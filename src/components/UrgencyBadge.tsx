import { Clock } from "lucide-react";
import { urgencyOf } from "@/lib/mock-data";

export function UrgencyBadge({ minutes }: { minutes: number }) {
  const level = urgencyOf(minutes);
  const label =
    minutes < 60
      ? `${minutes} min left`
      : `${Math.floor(minutes / 60)}h ${minutes % 60}m left`;

  const styles = {
    urgent: "bg-[color:var(--urgent)]/12 text-[color:var(--urgent)] ring-[color:var(--urgent)]/30",
    soon: "bg-[color:var(--warning)]/15 text-[color:var(--amber-warm)] ring-[color:var(--amber-warm)]/30",
    fresh: "bg-[color:var(--fresh)]/12 text-[color:var(--fresh)] ring-[color:var(--fresh)]/30",
  }[level];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles}`}
    >
      <Clock className="h-3 w-3" />
      {label}
    </span>
  );
}
