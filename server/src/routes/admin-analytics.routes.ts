import { Router } from "express";
import { requireRole, verifyToken } from "../middleware/auth.js";
import { CollectionRequest } from "../models/CollectionRequest.js";
import { Transaction } from "../models/Transaction.js";
import { User } from "../models/User.js";

export const adminAnalyticsRouter = Router();

adminAnalyticsRouter.get(
  "/",
  verifyToken,
  requireRole("admin"),
  async (_req, res) => {
    try {
      const [
        userStats,
        requestSummary,
        itemAgg,
        monthlyRequests,
        monthlyRevenue,
        statusStats,
        areaStats,
        centerStats,
      ] = await Promise.all([
        User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
        CollectionRequest.aggregate([
          {
            $group: {
              _id: null,
              totalRequests: { $sum: 1 },
              pendingRequests: {
                $sum: { $cond: [{ $eq: ["$status", "REQUESTED"] }, 1, 0] },
              },
              scheduledPickups: {
                $sum: { $cond: [{ $eq: ["$status", "SCHEDULED"] }, 1, 0] },
              },
              completedRequests: {
                $sum: { $cond: [{ $eq: ["$status", "COMPLETED"] }, 1, 0] },
              },
            },
          },
        ]),
        CollectionRequest.aggregate([
          { $unwind: "$items" },
          {
            $facet: {
              totals: [
                {
                  $group: {
                    _id: null,
                    totalWasteCollected: {
                      $sum: { $ifNull: ["$items.actualWeight", 0] },
                    },
                    totalRecyclable: {
                      $sum: { $ifNull: ["$items.recyclableWeight", 0] },
                    },
                    totalNonRecyclable: {
                      $sum: { $ifNull: ["$items.nonRecyclableWeight", 0] },
                    },
                  },
                },
              ],
              byCategory: [
                {
                  $group: {
                    _id: "$items.categoryName",
                    weight: {
                      $sum: {
                        $ifNull: [
                          "$items.actualWeight",
                          "$items.estimatedWeight",
                        ],
                      },
                    },
                    recyclable: {
                      $sum: { $ifNull: ["$items.recyclableWeight", 0] },
                    },
                  },
                },
                {
                  $project: { _id: 0, name: "$_id", weight: 1, recyclable: 1 },
                },
                { $sort: { weight: -1 } },
              ],
            },
          },
        ]),
        CollectionRequest.aggregate([
          {
            $group: {
              _id: {
                year: { $year: "$createdAt" },
                month: { $month: "$createdAt" },
              },
              requests: { $sum: 1 },
            },
          },
          { $sort: { "_id.year": 1, "_id.month": 1 } },
          {
            $project: {
              _id: 0,
              month: {
                $concat: [
                  { $toString: "$_id.month" },
                  "/",
                  { $toString: "$_id.year" },
                ],
              },
              requests: 1,
            },
          },
        ]),
        Transaction.aggregate([
          { $match: { status: "PAID" } },
          {
            $group: {
              _id: {
                year: {
                  $year: { $ifNull: ["$paidAt", "$createdAt"] },
                },
                month: {
                  $month: { $ifNull: ["$paidAt", "$createdAt"] },
                },
              },
              revenue: { $sum: "$amount" },
              totalRevenue: { $sum: "$amount" },
            },
          },
          { $sort: { "_id.year": 1, "_id.month": 1 } },
          {
            $project: {
              _id: 0,
              month: {
                $concat: [
                  { $toString: "$_id.month" },
                  "/",
                  { $toString: "$_id.year" },
                ],
              },
              revenue: 1,
            },
          },
        ]),
        CollectionRequest.aggregate([
          { $group: { _id: "$status", count: { $sum: 1 } } },
          { $project: { _id: 0, status: "$_id", count: 1 } },
          { $sort: { count: -1 } },
        ]),
        CollectionRequest.aggregate([
          {
            $lookup: {
              from: "areas",
              localField: "area",
              foreignField: "_id",
              as: "areaDoc",
            },
          },
          { $unwind: { path: "$areaDoc", preserveNullAndEmptyArrays: true } },
          {
            $group: {
              _id: { $ifNull: ["$areaDoc.name", "Unknown"] },
              count: { $sum: 1 },
            },
          },
          { $project: { _id: 0, area: "$_id", count: 1 } },
          { $sort: { count: -1 } },
          { $limit: 6 },
        ]),
        CollectionRequest.aggregate([
          { $unwind: "$items" },
          { $match: { "items.recyclingCenter": { $ne: null } } },
          {
            $lookup: {
              from: "recyclingcenters",
              localField: "items.recyclingCenter",
              foreignField: "_id",
              as: "centerDoc",
            },
          },
          { $unwind: { path: "$centerDoc", preserveNullAndEmptyArrays: true } },
          {
            $group: {
              _id: { $ifNull: ["$centerDoc.name", "Assigned Center"] },
              processedWeight: {
                $sum: {
                  $add: [
                    { $ifNull: ["$items.recyclableWeight", 0] },
                    { $ifNull: ["$items.nonRecyclableWeight", 0] },
                  ],
                },
              },
            },
          },
          { $project: { _id: 0, center: "$_id", processedWeight: 1 } },
          { $sort: { processedWeight: -1 } },
        ]),
      ]);

      const roleMap = Object.fromEntries(
        userStats.map((u) => [String(u._id ?? "").toLowerCase(), u.count]),
      );
      const summary = requestSummary[0] ?? {
        totalRequests: 0,
        pendingRequests: 0,
        scheduledPickups: 0,
        completedRequests: 0,
      };
      const itemTotals = itemAgg[0]?.totals?.[0] ?? {
        totalWasteCollected: 0,
        totalRecyclable: 0,
        totalNonRecyclable: 0,
      };
      const totalRevenue = monthlyRevenue.reduce(
        (sum, row) => sum + (row.revenue ?? 0),
        0,
      );

      // Merge monthly requests & revenue by month key
      const monthMap = new Map<
        string,
        { month: string; requests: number; revenue: number }
      >();
      for (const r of monthlyRequests) {
        monthMap.set(r.month, {
          month: r.month,
          requests: r.requests,
          revenue: 0,
        });
      }
      for (const rev of monthlyRevenue) {
        const existing = monthMap.get(rev.month);
        if (existing) {
          existing.revenue = rev.revenue;
        } else {
          monthMap.set(rev.month, {
            month: rev.month,
            requests: 0,
            revenue: rev.revenue,
          });
        }
      }

      res.json({
        success: true,
        summary: {
          totalCustomers: roleMap.customer ?? 0,
          totalOperators: roleMap.operator ?? 0,
          ...summary,
          totalWasteCollected: itemTotals.totalWasteCollected,
          totalRecycledWaste: itemTotals.totalRecyclable,
          totalRevenue,
        },
        monthlyStats: Array.from(monthMap.values()),
        categoryStats: itemAgg[0]?.byCategory ?? [],
        recyclingComparison: [
          { name: "Recyclable", value: itemTotals.totalRecyclable },
          { name: "Non-recyclable", value: itemTotals.totalNonRecyclable },
        ],
        statusStats,
        areaStats,
        centerStats,
      });
    } catch (err) {
      console.error(err);
      res
        .status(500)
        .json({ success: false, message: "Failed to load admin analytics" });
    }
  },
);
