export default function EmptyState({ title = "Nothing here yet", text = "Check back in a bit." }) {
  return (
    <div className="rounded-2xl border border-dashed border-brand-100 bg-white p-8 text-center shadow-sm">
      <div className="text-5xl">😋</div>
      <h3 className="mt-3 text-lg font-bold text-slate-950">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{text}</p>
    </div>
  );
}
