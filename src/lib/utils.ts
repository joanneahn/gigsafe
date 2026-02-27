import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatKRW(amount: number): string {
  return new Intl.NumberFormat("ko-KR").format(amount);
}

export function formatKRWFull(amount: number): string {
  return `₩${formatKRW(amount)}`;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const dayNames = ["일", "월", "화", "수", "목", "금", "토"];
  const dayName = dayNames[date.getDay()];
  return `${String(month).padStart(2, "0")}.${String(day).padStart(2, "0")} (${dayName})`;
}

export function calcTax(amount: number, taxType: "3.3" | "8.8" | "none"): number {
  if (taxType === "none") return 0;
  const rate = taxType === "3.3" ? 0.033 : 0.088;
  return Math.round(amount * rate);
}

export function calcNetAmount(amount: number, taxType: "3.3" | "8.8" | "none"): number {
  return amount - calcTax(amount, taxType);
}

export function getDaysUntilExpiry(statuteExpiry: string): number {
  const expiry = new Date(statuteExpiry);
  const today = new Date();
  const diff = expiry.getTime() - today.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function getStatuteProgress(dueDate: string, statuteExpiry: string): number {
  const due = new Date(dueDate).getTime();
  const expiry = new Date(statuteExpiry).getTime();
  const today = Date.now();
  const total = expiry - due;
  const elapsed = today - due;
  return Math.min(100, Math.max(0, (elapsed / total) * 100));
}

export function getUrgencyColor(daysLeft: number): string {
  if (daysLeft < 180) return "text-red-400";
  if (daysLeft < 300) return "text-amber-400";
  return "text-emerald-400";
}

export function getUrgencyBarColor(daysLeft: number): string {
  if (daysLeft < 180) return "bg-red-500";
  if (daysLeft < 300) return "bg-amber-500";
  return "bg-emerald-500";
}

export function getTrustGradeColor(grade: string): string {
  const colors: Record<string, string> = {
    S: "text-amber-400 bg-amber-500/20",
    A: "text-emerald-400 bg-emerald-500/20",
    B: "text-blue-400 bg-blue-500/20",
    C: "text-zinc-300 bg-zinc-700/50",
    F: "text-red-400 bg-red-500/20",
  };
  return colors[grade] || colors.B;
}

export function getInstrumentEmoji(instrument: string): string {
  const map: Record<string, string> = {
    피아노: "🎹",
    베이스: "🎸",
    기타: "🎸",
    드럼: "🥁",
    색소폰: "🎷",
    트럼펫: "🎺",
    바이올린: "🎻",
    보컬: "🎤",
  };
  return map[instrument] || "🎵";
}
