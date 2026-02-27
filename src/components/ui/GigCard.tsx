"use client";

import { cn } from "@/lib/utils";
import { formatKRW } from "@/lib/utils";

export type GigStatus = "confirmed" | "pending" | "completed" | "disputed" | "cancelled";

export interface GigCardData {
  id?: string;
  date: string;
  time: string;
  venue: string;
  title: string;
  pay: number;
  status: GigStatus;
}

interface GigCardProps {
  gig: GigCardData;
  onClick?: () => void;
}

const statusConfig: Record<GigStatus, { dot: string; badge: string; label: string }> = {
  confirmed: {
    dot: "bg-emerald-500",
    badge: "bg-emerald-500/20 text-emerald-400",
    label: "계약완료",
  },
  pending: {
    dot: "bg-amber-500",
    badge: "bg-amber-500/20 text-amber-400",
    label: "확인대기",
  },
  completed: {
    dot: "bg-blue-500",
    badge: "bg-blue-500/20 text-blue-400",
    label: "공연완료",
  },
  disputed: {
    dot: "bg-red-500",
    badge: "bg-red-500/20 text-red-400",
    label: "분쟁중",
  },
  cancelled: {
    dot: "bg-zinc-500",
    badge: "bg-zinc-700/50 text-zinc-400",
    label: "취소됨",
  },
};

export function GigCard({ gig, onClick }: GigCardProps) {
  const config = statusConfig[gig.status];

  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-zinc-800/40 hover:bg-zinc-800/70 border border-zinc-700/30 rounded-xl p-4 transition-all active:scale-[0.98]"
    >
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={cn("w-2 h-2 rounded-full flex-shrink-0", config.dot)} />
          <span className="text-sm font-semibold text-white">{gig.date}</span>
          <span className="text-xs text-zinc-500">{gig.time}</span>
        </div>
        <span
          className={cn(
            "text-[10px] px-2 py-0.5 rounded-full font-medium flex-shrink-0",
            config.badge
          )}
        >
          {config.label}
        </span>
      </div>
      <div className="text-sm text-zinc-300">{gig.venue}</div>
      <div className="text-xs text-zinc-500 mt-0.5">{gig.title}</div>
      <div className="text-sm font-bold text-amber-400 mt-2">
        ₩{formatKRW(gig.pay)}
      </div>
    </button>
  );
}
