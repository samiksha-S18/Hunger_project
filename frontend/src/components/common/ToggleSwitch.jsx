export default function ToggleSwitch({ checked, onChange, label, description, status = true }) {
  return (
    <label className="flex items-center justify-between gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <span>
        <span className="block font-black text-slate-950">{label}</span>
        {description && <span className="mt-1 block text-sm text-slate-500">{description}</span>}
      </span>
      <span className="flex shrink-0 items-center gap-3">
        {status && <span className="text-sm font-black text-slate-600">{checked ? "On" : "Off"}</span>}
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="peer sr-only"
        />
        <span className="relative h-7 w-12 rounded-full bg-slate-200 transition peer-checked:bg-[#6C3FD4]">
          <span
            className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white shadow transition ${
              checked ? "translate-x-5" : ""
            }`}
          />
        </span>
      </span>
    </label>
  );
}
