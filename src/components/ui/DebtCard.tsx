"use client";

import { cn, formatKRW, getUrgencyColor, getUrgencyBarColor } from "@/lib/utils";
import type { DebtTracker } from "@/types/collection";

interface DebtCardProps {
  debt: {
    venue: string;
    date: string;
    amount: number;
    daysLeft: number;
    reminders: number;
    status?: string;
  };
  onRemind?: () => void;
  onDetail?: () => void;
  onLegal?: () => void;
}

export function DebtCard({ debt, onRemind, onDetail, onLegal }: DebtCardProps) {
  const barPercent = Math.min(((365 - debt.daysLeft) / 365) * 100, 100);
  const barColor = getUrgencyBarColor(debt.daysLeft);
  const urgencyColor = getUrgencyColor(debt.daysLeft);
  const isUrgent = debt.daysLeft < 180;

  return (
    <div className="bg-zinc-800/40 border border-zinc-700/30 rounded-xl p-4">
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="text-sm font-semibold text-white">{debt.venue}</div>
          <div className="text-xs text-zinc-500">{debt.date} 공연</div>
        </div>
        <span className={cn("text-lg font-bold tabular-nums", urgencyColor)}>
          D-{debt.daysLeft}
        </span>
      </div>

      <div className="text-sm font-bold text-white mb-2">₩{formatKRW(debt.amount)}</div>

      <div className="w-full h-2 bg-zinc-700 rounded-full overflow-hidden mb-2">
        <div
          className={cn("h-full rounded-full transition-all", barColor)}
          style={{ width: `${barPercent}%` }}
        />
      </div>

      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] text-zinc-500">
          소멸시효 {Math.round(barPercent)}% 경과
        </span>
        <span className="text-[10px] text-zinc-500">독촉 {debt.reminders}회</span>
      </div>

      <div className="flex gap-2">
        {isUrgent ? (
          <button
            onClick={onLegal}
            className="flex-1 bg-red-500/20 text-red-400 text-xs font-medium py-2 rounded-lg hover:bg-red-500/30 transition-colors active:scale-95"
          >
            내용증명 발송
          </button>
        ) : (
          <button
            onClick={onRemind}
            className="flex-1 bg-amber-500/20 text-amber-400 text-xs font-medium py-2 rounded-lg hover:bg-amber-500/30 transition-colors active:scale-95"
          >
            독촉 보내기
          </button>
        )}
        <button
          onClick={onDetail}
          className="flex-1 bg-zinc-700/50 text-zinc-300 text-xs font-medium py-2 rounded-lg hover:bg-zinc-700 transition-colors active:scale-95"
        >
          상세보기
        </button>
      </div>
    </div>
  );
}
