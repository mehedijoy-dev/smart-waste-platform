const STATUS_STYLE: Record<string, string> = {
  REQUESTED: "badge-warning",
  APPROVED: "badge-info",
  SCHEDULED: "badge-info",
  COLLECTED: "badge-accent",
  AWAITING_PAYMENT: "badge-warning",
  PAID: "badge-success",
  COMPLETED: "badge-success",
  REJECTED: "badge-error",
  CANCELLED: "badge-neutral",
};

const PAYMENT_STYLE: Record<string, string> = {
  UNPAID: "badge-warning badge-outline",
  PENDING: "badge-info badge-outline",
  PAID: "badge-success",
  FAILED: "badge-error",
};

export function statusLabel(status: string) {
  return status.replace(/_/g, " ");
}

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`badge whitespace-nowrap ${STATUS_STYLE[status] ?? "badge-outline"}`}
    >
      {statusLabel(status)}
    </span>
  );
}

export function PaymentBadge({ status }: { status: string }) {
  return (
    <span
      className={`badge whitespace-nowrap ${PAYMENT_STYLE[status] ?? "badge-outline"}`}
    >
      {status}
    </span>
  );
}
