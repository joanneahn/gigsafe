"use client";

import { useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

interface NavItem {
  key: string;
  path: string;
  icon: string;
  label: string;
}

const navItems: NavItem[] = [
  { key: "home", path: "/dashboard", icon: "🏠", label: "홈" },
  { key: "contracts", path: "/contracts", icon: "📋", label: "계약" },
  { key: "payments", path: "/payments", icon: "💰", label: "정산" },
  { key: "debts", path: "/debts", icon: "⚠️", label: "미수금" },
  { key: "more", path: "/more", icon: "👤", label: "더보기" },
];

export function BottomNav() {
  const router = useRouter();
  const pathname = usePathname();

  const isActive = (path: string) => {
    if (path === "/dashboard") return pathname === "/dashboard" || pathname === "/";
    return pathname.startsWith(path);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pointer-events-none">
      <div
        className="w-full max-w-[430px] bg-zinc-900/95 backdrop-blur-xl border-t border-zinc-800/60 flex justify-around py-2 px-1 pointer-events-auto safe-bottom"
        style={{ paddingBottom: "max(8px, env(safe-area-inset-bottom))" }}
      >
        {navItems.map((item) => (
          <button
            key={item.key}
            onClick={() => router.push(item.path)}
            className={cn(
              "flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg transition-all",
              isActive(item.path)
                ? "text-amber-400"
                : "text-zinc-500 hover:text-zinc-300 active:scale-95"
            )}
          >
            <span className="text-lg leading-none">{item.icon}</span>
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
