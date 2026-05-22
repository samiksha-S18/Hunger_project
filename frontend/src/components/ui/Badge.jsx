import { statusLabel } from "../../utils/format";

const toneMap = {
  placed: "bg-amber-100 text-amber-800",
  accepted: "bg-blue-100 text-blue-800",
  preparing: "bg-brand-100 text-brand-700",
  out_for_delivery: "bg-cyan-100 text-cyan-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-700",
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-emerald-100 text-emerald-800",
  replied: "bg-blue-100 text-blue-800",
  open: "bg-amber-100 text-amber-800",
  closed: "bg-slate-200 text-slate-700"
};

export default function Badge({ value, children }) {
  const tone = String(value || "").toLowerCase().replaceAll(" ", "_");
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${toneMap[tone] || "bg-brand-100 text-brand-700"}`}>
      {children || statusLabel(value)}
    </span>
  );
}
