import { cn } from "@/lib/utils";

interface MobileContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function MobileContainer({ children, className }: MobileContainerProps) {
  return (
    <div className="min-h-screen bg-zinc-950 flex justify-center">
      <div
        className={cn(
          "w-full max-w-[430px] min-h-screen bg-zinc-950 relative border-x border-zinc-800/20",
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}
