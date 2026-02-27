interface SectionHeaderProps {
  title: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function SectionHeader({ title, action }: SectionHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <h3 className="text-sm font-bold text-white">{title}</h3>
      {action && (
        <button
          onClick={action.onClick}
          className="text-xs text-amber-400 hover:text-amber-300 transition-colors"
        >
          {action.label} →
        </button>
      )}
    </div>
  );
}
