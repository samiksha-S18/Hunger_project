import SafeImage from "../ui/SafeImage";
import { categoryImage } from "../../utils/constants";

export default function CategoryChips({ categories, activeCategory, onChange }) {
  return (
    <section className="flex gap-3 overflow-x-auto pb-2 hide-scrollbar" aria-label="Food categories">
      {categories.map((category) => {
        const active = activeCategory === category;
        const query = category === "All" ? "indian food platter" : category;
        return (
          <button
            key={category}
            type="button"
            onClick={() => onChange(category)}
            className={`flex min-w-[92px] flex-col items-center gap-2 rounded-2xl border px-3 py-3 text-sm font-black transition ${
              active
                ? "border-[#6C3FD4] bg-[#6C3FD4] text-white shadow-soft"
                : "border-gray-100 bg-white text-slate-700 hover:border-[#6C3FD4]/30"
            }`}
          >
            <SafeImage
              src={categoryImage(query)}
              fallback="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80"
              alt={category}
              className="h-[60px] w-[60px] rounded-full object-cover ring-2 ring-white"
              loading="lazy"
            />
            <span className="leading-tight">{category}</span>
          </button>
        );
      })}
    </section>
  );
}
