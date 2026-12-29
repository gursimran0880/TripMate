// Friendly placeholder when a list has no items yet.
export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line-strong px-6 py-10 text-center">
      {Icon && <span className="mb-3 grid h-12 w-12 place-items-center rounded-full bg-ocean-50 text-ocean-600"><Icon className="h-6 w-6" /></span>}
      <p className="font-medium text-ink">{title}</p>
      {message && <p className="mt-1 max-w-sm text-sm text-muted">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
