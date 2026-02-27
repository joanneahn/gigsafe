import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "GigSafe — 공유 일정",
  description: "GigSafe에서 공유된 공연·합주 정보입니다.",
  robots: "noindex, nofollow",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function ShareLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        minHeight: "100dvh",
        background: "linear-gradient(160deg, #18181b 0%, #09090b 60%, #111827 100%)",
      }}
    >
      <style>{`
        @media print {
          body { background: white !important; }
          .no-print { display: none !important; }
          .print-card {
            box-shadow: none !important;
            border: 1px solid #e5e7eb !important;
            max-width: 100% !important;
          }
        }
      `}</style>
      {children}
    </div>
  );
}
