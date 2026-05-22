import { Leaf, Utensils } from "lucide-react";
import toast from "react-hot-toast";
import { useUserStore } from "../../stores";

export default function PreferencesPage() {
  const vegMode = useUserStore((state) => state.preferences.vegMode);
  const updatePreferences = useUserStore((state) => state.updatePreferences);

  const setMode = (value) => {
    updatePreferences({ vegMode: value });
    toast.success(value ? "Veg mode enabled" : "Showing veg and non-veg items");
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h1 className="text-2xl font-black text-slate-950">Food Preferences</h1>
      <p className="mt-1 text-sm text-slate-500">This preference filters restaurant listings and menu items.</p>

      <div className="mt-6 grid gap-3 rounded-2xl bg-slate-50 p-2 sm:grid-cols-2">
        <button
          onClick={() => setMode(true)}
          className={`flex items-center justify-center gap-3 rounded-2xl px-5 py-6 text-lg font-black transition ${
            vegMode ? "bg-[#1D9E75] text-white shadow-soft" : "bg-white text-slate-600"
          }`}
        >
          <Leaf size={24} /> VEG
        </button>
        <button
          onClick={() => setMode(false)}
          className={`flex items-center justify-center gap-3 rounded-2xl px-5 py-6 text-lg font-black transition ${
            !vegMode ? "bg-brand-600 text-white shadow-soft" : "bg-white text-slate-600"
          }`}
        >
          <Utensils size={24} /> NON-VEG
        </button>
      </div>

      <div className="mt-5 rounded-2xl border border-gray-100 p-4">
        <p className="font-black text-slate-950">Current mode</p>
        <p className="mt-1 text-sm text-slate-500">
          {vegMode ? "Only vegetarian dishes appear across Hunger." : "Both vegetarian and non-vegetarian dishes appear."}
        </p>
      </div>
    </div>
  );
}
