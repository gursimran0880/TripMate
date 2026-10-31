// Friendly placeholder when a list has no items yet.
export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-white/10 px-6 py-10 text-center">
      {Icon && <Icon className="mb-3 h-8 w-8 text-slate-500" />}
      <p className="font-medium text-slate-200">{title}</p>
      {message && <p className="mt-1 max-w-sm text-sm text-slate-500">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
