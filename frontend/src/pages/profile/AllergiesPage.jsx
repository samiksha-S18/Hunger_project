import { useState } from "react";
import { X } from "lucide-react";
import toast from "react-hot-toast";
import { useUserStore } from "../../stores";
import { allergens as suggestions } from "../../utils/constants";

export default function AllergiesPage() {
  const allergies = useUserStore((state) => state.allergies);
  const addAllergy = useUserStore((state) => state.addAllergy);
  const removeAllergy = useUserStore((state) => state.removeAllergy);
  const [custom, setCustom] = useState("");

  const add = (value) => {
    addAllergy(value);
    toast.success("Allergy saved");
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h1 className="text-2xl font-black text-slate-950">Allergies</h1>
      <p className="mt-1 text-sm text-slate-500">Saved allergies trigger warnings on matching dishes and reorders.</p>

      <div className="mt-5">
        <p className="mb-3 text-sm font-black text-slate-700">Common Suggestions</p>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((item) => {
            const active = allergies.some((entry) => entry.toLowerCase() === item.toLowerCase());
            return (
              <button
                key={item}
                className={`rounded-full px-4 py-2 text-sm font-black ${
                  active ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-700"
                }`}
                onClick={() => (active ? removeAllergy(item) : add(item))}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex gap-2">
        <input className="input" placeholder="Custom allergy" value={custom} onChange={(event) => setCustom(event.target.value)} />
        <button
          className="btn-primary shrink-0"
          onClick={() => {
            if (!custom.trim()) return;
            add(custom.trim());
            setCustom("");
          }}
        >
          Add
        </button>
      </div>

      <div className="mt-6">
        <p className="mb-3 text-sm font-black text-slate-700">Saved Allergies</p>
        <div className="flex flex-wrap gap-2">
          {allergies.map((item) => (
            <span key={item} className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2 text-sm font-black text-white">
              {item}
              <button onClick={() => removeAllergy(item)} aria-label={`Remove ${item}`}>
                <X size={15} />
              </button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
