import { emojiRating } from "../../utils/format";

export default function EmojiRating({ value, onChange, label }) {
  const values = [1, 2, 3, 4, 5];
  return (
    <div>
      {label && <p className="mb-2 text-sm font-bold text-slate-700">{label}</p>}
      <div className="flex gap-2">
        {values.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onChange?.(item)}
            className={`grid h-11 w-11 place-items-center rounded-lg border text-2xl transition ${
              Number(value) === item ? "border-brand-600 bg-brand-100" : "border-slate-200 bg-white hover:border-brand-300"
            }`}
            aria-label={`${item} rating`}
          >
            {emojiRating(item)}
          </button>
        ))}
      </div>
    </div>
  );
}
