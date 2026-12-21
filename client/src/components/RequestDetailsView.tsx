import { PaymentBadge } from "@/components/StatusBadge";
import { formatDate, formatMoney } from "@/lib/format";
import type { RequestDetails } from "@/lib/types";

const FLOW = [
  { key: "REQUESTED", label: "Requested" },
  { key: "APPROVED", label: "Approved" },
  { key: "SCHEDULED", label: "Scheduled" },
  { key: "COLLECTED", label: "Collected" },
  { key: "AWAITING_PAYMENT", label: "Awaiting payment" },
  { key: "PAID", label: "Paid" },
  { key: "COMPLETED", label: "Completed" },
];

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-box bg-base-100 p-4 shadow-sm sm:p-5">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value?: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b border-base-200 py-2 text-sm last:border-0">
      <span className="opacity-70">{label}</span>
      <span className="text-right font-medium">{value || "-"}</span>
    </div>
  );
}

interface Props {
  request: RequestDetails;
  showCustomer?: boolean;
}

export default function RequestDetailsView({
  request,
  showCustomer = false,
}: Props) {
  const currentIndex = FLOW.findIndex((s) => s.key === request.status);
  const totalActual = request.items.reduce(
    (sum, item) => sum + (item.actualWeight ?? 0),
    0,
  );
  const hasRecycling = request.items.some(
    (item) => item.recyclableWeight != null,
  );

  return (
    <div className="space-y-4">
      {request.status === "REJECTED" && (
        <div role="alert" className="alert alert-error">
          <span>
            Request rejected: {request.rejectionReason || "No reason provided"}
          </span>
        </div>
      )}
      {request.status === "CANCELLED" && (
        <div role="alert" className="alert alert-warning">
          <span>This request was cancelled.</span>
        </div>
      )}

      {currentIndex >= 0 && (
        <div className="rounded-box bg-base-100 p-4 shadow-sm">
          <ul className="steps steps-vertical w-full sm:steps-horizontal">
            {FLOW.map((step, i) => (
              <li
                key={step.key}
                className={`step ${i <= currentIndex ? "step-primary" : ""}`}
              >
                {step.label}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {showCustomer && (
          <Card title="Customer">
            <Row label="Name" value={request.customerName} />
            <Row label="Email" value={request.customerEmail} />
            <Row label="Phone" value={request.customerPhone} />
          </Card>
        )}

        <Card title="Pickup information">
          <Row label="Address" value={request.address} />
          <Row
            label="Area"
            value={
              request.area ? `${request.area.name}, ${request.area.city}` : ""
            }
          />
          <Row
            label="Preferred date"
            value={formatDate(request.preferredDate)}
          />
          <Row label="Preferred time" value={request.preferredTimeSlot} />
          <Row
            label="Scheduled pickup"
            value={
              request.scheduledDate
                ? `${formatDate(request.scheduledDate)}, ${request.scheduledTimeSlot ?? ""}`
                : ""
            }
          />
          <Row label="Instructions" value={request.instructions} />
        </Card>

        <Card title="Operator and fee">
          <Row label="Assigned operator" value={request.operator?.name} />
          <Row label="Operator phone" value={request.operator?.phone} />
          <Row
            label="Estimated fee"
            value={formatMoney(request.estimatedFee)}
          />
          <Row
            label="Final fee"
            value={
              request.finalFee != null
                ? formatMoney(request.finalFee)
                : "Not calculated yet"
            }
          />
          <Row
            label="Payment status"
            value={<PaymentBadge status={request.paymentStatus} />}
          />
          <Row
            label="Total collected weight"
            value={totalActual ? `${totalActual} kg` : ""}
          />
        </Card>
      </div>

      <Card title="Waste categories">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Estimated</th>
                <th>Actual</th>
                <th>Unit price</th>
              </tr>
            </thead>
            <tbody>
              {request.items.map((item, i) => (
                <tr key={i}>
                  <td>
                    <div className="flex items-center gap-3">
                      {item.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image}
                          alt={item.categoryName}
                          className="h-10 w-10 rounded-lg object-cover"
                        />
                      )}
                      <div>
                        <div className="font-medium">{item.categoryName}</div>
                        {item.description && (
                          <div className="text-xs opacity-70">
                            {item.description}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>{item.estimatedWeight} kg</td>
                  <td>
                    {item.actualWeight != null
                      ? `${item.actualWeight} kg`
                      : "-"}
                  </td>
                  <td>৳{item.pricePerKg}/kg</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {(request.collectionDate ||
        request.collectionNotes ||
        request.collectionProof) && (
        <Card title="Collection details">
          <Row
            label="Collected on"
            value={formatDate(request.collectionDate)}
          />
          <Row label="Notes" value={request.collectionNotes} />
          {request.collectionProof && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={request.collectionProof}
              alt="Collection proof"
              className="mt-3 h-40 rounded-box object-cover"
            />
          )}
        </Card>
      )}

      {hasRecycling && (
        <Card title="Recycling summary">
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Collected</th>
                  <th>Recyclable</th>
                  <th>Non-recyclable</th>
                  <th>Center</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {request.items.map((item, i) => (
                  <tr key={i}>
                    <td>
                      {item.categoryName}
                      {item.processingNotes && (
                        <span className="block text-xs opacity-60">
                          {item.processingNotes}
                        </span>
                      )}
                    </td>
                    <td>{item.actualWeight ?? "-"} kg</td>
                    <td>{item.recyclableWeight ?? "-"} kg</td>
                    <td>{item.nonRecyclableWeight ?? "-"} kg</td>
                    <td>{item.recyclingCenter?.name ?? "-"}</td>
                    <td>
                      <span className="badge badge-outline">
                        {item.processingStatus ?? "PENDING"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
