import { Router } from "express";
import { z } from "zod";
import { Area } from "../models/Area.js";
import { Category } from "../models/Category.js";
import { firstError } from "../utils/http.js";

const bodySchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(1000),
      }),
    )
    .min(1)
    .max(20),
});

// small per-IP limit so nobody can drain the API quota
const hits = new Map<string, { count: number; resetAt: number }>();
function isLimited(ip: string) {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 15;
}

function buildSystemPrompt(
  categories: {
    name: string;
    pricePerKg: number;
    acceptedExamples: string[];
  }[],
  areas: string[],
) {
  const categoryLines =
    categories
      .map(
        (c) =>
          `- ${c.name}: ৳${c.pricePerKg} per kg. Accepts: ${c.acceptedExamples.join(", ") || "general items"}`,
      )
      .join("\n") || "- No categories are available right now.";
  const areaLines =
    areas.join(", ") || "No service areas are available right now.";

  return `You are the Waste Management Assistant of EcoCollect, a waste collection and recycling platform.

WHAT YOU HELP WITH
- Explain waste categories and which category suits an item the user describes.
- Explain how plastic, paper, glass and metal are recycled.
- Explain what waste the platform accepts and how it works.
- Guide users through requesting a pickup.
- Give waste reduction tips and answer general recycling questions.

HOW THE PLATFORM WORKS
1. The customer registers, opens Dashboard, then Request Pickup. Steps: select waste categories, enter an estimated weight for each, enter pickup address, service area, preferred date and time slot (09:00 AM-12:00 PM, 12:00 PM-03:00 PM or 03:00 PM-06:00 PM), review, submit.
2. The admin approves the request and assigns an operator. The admin can also reject it with a reason.
3. The operator confirms the pickup schedule and collects the waste.
4. The operator records the actual weight. The final fee is the actual weight of each category multiplied by its price per kg. The weight the customer enters is only an estimate.
5. The customer pays the final fee online by card.
6. After payment the operator sorts the waste and records how much was recyclable and non-recyclable. Then the request is completed.
Request statuses: Requested, Approved, Scheduled, Collected, Awaiting payment, Paid, Completed, plus Rejected and Cancelled.
A customer can cancel only while the request is Requested, Approved or Scheduled.

ACCEPTED WASTE CATEGORIES (live data)
${categoryLines}

SERVICE AREAS (live data)
${areaLines}

STRICT RULES
- Never invent collection requests, payment details, prices, dates or platform statistics. Use only the information above.
- If the user asks about their own requests or payments, tell them to open My Requests or Payments in their dashboard. You cannot see their account.
- If you are not sure about something, say so.
- Hazardous, medical and illegal waste is not accepted.
- If a question is not about waste, recycling or this platform, politely say you can only help with those topics.
- Reply in the same language as the user (English or Bangla).
- Keep answers short (under 120 words), in plain text with no markdown symbols. Use simple lines starting with a hyphen for lists.`;
}

// the main model first, then the backups when it is busy or unavailable
function getModels() {
  const main = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const backups = (
    process.env.GEMINI_FALLBACK_MODELS ||
    "gemini-2.5-flash,gemini-2.5-flash-lite"
  )
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);
  return [...new Set([main, ...backups])];
}

async function askGemini(
  model: string,
  apiKey: string,
  systemPrompt: string,
  history: { role: "user" | "assistant"; content: string }[],
): Promise<{ reply?: string; status: number }> {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: history.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
          })),
          generationConfig: { temperature: 0.4, maxOutputTokens: 1024 },
        }),
        signal: AbortSignal.timeout(15000),
      },
    );

    if (!response.ok) {
      console.error(`Gemini ${model} error`, response.status);
      return { status: response.status };
    }

    const json = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const reply = json.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim();
    return reply ? { reply, status: 200 } : { status: 204 };
  } catch (error) {
    console.error(
      `Gemini ${model} request failed`,
      error instanceof Error ? error.name : error,
    );
    return { status: 0 };
  }
}

export const aiRouter = Router();

aiRouter.post("/chat", async (req, res) => {
  if (isLimited(req.ip ?? "unknown")) {
    return res
      .status(429)
      .json({
        success: false,
        message: "Too many messages. Please wait a minute and try again.",
      });
  }

  const parsed = bodySchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ success: false, message: firstError(parsed.error) });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res
      .status(503)
      .json({
        success: false,
        message: "The assistant is not configured yet.",
      });
  }

  // Gemini needs the conversation to start with a user message
  const history = [...parsed.data.messages];
  while (history.length > 0 && history[0].role !== "user") history.shift();
  if (history.length === 0) {
    return res
      .status(400)
      .json({ success: false, message: "Send a question first." });
  }

  const [categories, areas] = await Promise.all([
    Category.find({ isActive: true })
      .select("name pricePerKg acceptedExamples")
      .lean(),
    Area.find({ isActive: true }).select("name city").lean(),
  ]);

  const systemPrompt = buildSystemPrompt(
    categories.map((c) => ({
      name: c.name as string,
      pricePerKg: c.pricePerKg as number,
      acceptedExamples: (c.acceptedExamples as string[]) ?? [],
    })),
    areas.map((a) => `${a.name}, ${a.city}`),
  );

  let lastStatus = 0;
  for (const model of getModels()) {
    const result = await askGemini(model, apiKey, systemPrompt, history);
    if (result.reply) return res.json({ success: true, reply: result.reply });
    lastStatus = result.status;
    // a wrong key fails on every model, no point in trying the others
    if (lastStatus === 401 || lastStatus === 403) break;
  }

  const busy = lastStatus === 429 || lastStatus === 503 || lastStatus === 0;
  res.status(502).json({
    success: false,
    message: busy
      ? "The assistant is busy right now. Please try again in a moment."
      : "The assistant is unavailable right now. Please try again later.",
  });
});
