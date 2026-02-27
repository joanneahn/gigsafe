interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
}

export function EmptyState({ icon = "🎵", title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="text-4xl mb-3">{icon}</div>
      <div className="text-sm font-medium text-zinc-400">{title}</div>
      {description && (
        <div className="text-xs text-zinc-600 mt-1">{description}</div>
      )}
    </div>
  );
}
