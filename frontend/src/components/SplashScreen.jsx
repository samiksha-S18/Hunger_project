const foods = ["🍕", "🍔", "🍜", "🥗", "🍟", "🍩", "🥤", "🌮"];

export default function SplashScreen() {
  return (
    <div className="fixed inset-0 z-[80] overflow-hidden bg-brand-950 text-white">
      {foods.map((food, index) => (
        <span
          key={food}
          className="food-float text-5xl sm:text-7xl"
          style={{
            left: `${8 + index * 12}%`,
            animationDuration: `${7 + index * 0.8}s`,
            animationDelay: `${index * 0.25}s`
          }}
        >
          {food}
        </span>
      ))}
      <div className="relative z-10 grid h-full place-items-center">
        <h1 className="splash-title text-5xl font-black sm:text-7xl">Hunger 😋</h1>
      </div>
    </div>
  );
}
