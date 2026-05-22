export default function Spinner({ label = "Loading" }) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 text-brand-700">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" />
      <p className="text-sm font-semibold">{label}</p>
    </div>
  );
}
