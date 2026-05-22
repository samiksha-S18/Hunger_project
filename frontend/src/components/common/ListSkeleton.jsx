export default function ListSkeleton({ count = 6, variant = "card" }) {
  return (
    <div className={variant === "row" ? "grid gap-4" : "grid gap-5 sm:grid-cols-2 lg:grid-cols-3"}>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={`animate-pulse rounded-2xl border border-gray-100 bg-white shadow-sm ${
            variant === "row" ? "h-32" : "h-72"
          }`}
        >
          <div className={`${variant === "row" ? "h-full" : "h-40"} rounded-t-2xl bg-slate-100`} />
          {variant !== "row" && (
            <div className="space-y-3 p-4">
              <div className="h-4 w-3/4 rounded bg-slate-100" />
              <div className="h-3 w-1/2 rounded bg-slate-100" />
              <div className="h-8 w-full rounded bg-slate-100" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
