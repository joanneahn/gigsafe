import { cn } from "@/lib/utils";

interface StatCardProps {
  icon: string;
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
  className?: string;
}

export function StatCard({ icon, label, value, sub, accent, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl p-4 flex-1",
        accent
          ? "bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/20"
          : "bg-zinc-800/60 border border-zinc-700/40",
        className
      )}
    >
      <div className="text-xs text-zinc-400 mb-1">
        {icon} {label}
      </div>
      <div
        className={cn(
          "text-xl font-bold tracking-tight",
          accent ? "text-amber-400" : "text-white"
        )}
      >
        {value}
      </div>
      {sub && <div className="text-xs text-zinc-500 mt-0.5">{sub}</div>}
    </div>
  );
}
