import type { LucideIcon } from "lucide-react";

export default function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex items-center gap-4 rounded-box bg-base-100 p-4 shadow-sm">
      <div className="rounded-lg bg-primary/10 p-3 text-primary">
        <Icon size={22} />
      </div>
      <div>
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-sm opacity-70">{label}</div>
      </div>
    </div>
  );
}
