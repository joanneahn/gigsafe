"use client";

import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface HeaderProps {
  title?: string;
  onBack?: () => void;
  showBack?: boolean;
  className?: string;
}

export function Header({ title, onBack, showBack, className }: HeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      router.back();
    }
  };

  return (
    <header
      className={cn(
        "sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/50 px-4 py-3 flex items-center justify-between",
        className
      )}
      style={{ paddingTop: "max(12px, env(safe-area-inset-top))" }}
    >
      <div className="flex items-center gap-3">
        {(showBack || onBack) && (
          <button
            onClick={handleBack}
            className="text-zinc-400 hover:text-white text-lg w-8 h-8 flex items-center justify-center rounded-lg hover:bg-zinc-800 transition-all"
          >
            ←
          </button>
        )}
        <span className="font-bold text-white text-lg tracking-tight">
          {title || "GigSafe"}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-sm transition-colors">
          🔔
        </button>
        <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-sm">
          🎹
        </div>
      </div>
    </header>
  );
}
