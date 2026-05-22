export default function FoodMark({ isVeg, size = "md" }) {
  const box = size === "sm" ? "h-4 w-4" : "h-5 w-5";
  const dot = size === "sm" ? "h-2 w-2" : "h-2.5 w-2.5";

  return (
    <span
      className={`grid ${box} shrink-0 place-items-center rounded-[3px] border ${
        isVeg ? "border-[#1D9E75]" : "border-[#E24B4A]"
      }`}
      aria-label={isVeg ? "Vegetarian" : "Non vegetarian"}
      title={isVeg ? "Vegetarian" : "Non vegetarian"}
    >
      {isVeg ? (
        <span className={`${dot} rounded-full bg-[#1D9E75]`} />
      ) : (
        <span
          className="h-0 w-0"
          style={{
            borderLeft: "5px solid transparent",
            borderRight: "5px solid transparent",
            borderBottom: "9px solid #E24B4A"
          }}
        />
      )}
    </span>
  );
}
