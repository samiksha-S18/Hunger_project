import { useEffect, useMemo, useState } from "react";
import { Filter } from "lucide-react";
import { categories, restaurants } from "../../data/restaurants";
import { useUserStore } from "../../stores";
import api from "../../utils/api";
import { mapRestaurant } from "../../utils/restaurantMapper";
import RestaurantCard from "../../components/RestaurantCard";
import EmptyState from "../../components/ui/EmptyState";
import { CategoryChips, ListSkeleton, PageTransition } from "../../components/common";

const quickFilters = ["Near & Fast", "Under ₹200", "Pure Veg"];

const getFastestMinutes = (deliveryTime = "") => Number(deliveryTime.match(/\d+/)?.[0] || 999);

const restaurantMatches = (restaurant, category, vegMode, quickFilter) => {
  const categoryMatch =
    category === "All" ||
    restaurant.cuisine.includes(category) ||
    restaurant.menu.some((item) => item.category === category);
  const vegMatch = !vegMode || restaurant.menu.some((item) => item.isVeg);
  const quickMatch =
    !quickFilter ||
    (quickFilter === "Near & Fast" && getFastestMinutes(restaurant.deliveryTime) <= 25) ||
    (quickFilter.startsWith("Under") &&
      (restaurant.menu.some((item) => item.price <= 200) || restaurant.priceForTwo <= 400)) ||
    (quickFilter === "Pure Veg" && restaurant.isVeg);

  return categoryMatch && vegMatch && quickMatch;
};

export default function HomePage() {
  const vegMode = useUserStore((state) => state.preferences.vegMode);
  const [sourceRestaurants, setSourceRestaurants] = useState(restaurants);
  const [category, setCategory] = useState("All");
  const [quickFilter, setQuickFilter] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/restaurants", { params: { veg: vegMode ? "true" : undefined } })
      .then(({ data }) => {
        if (data.restaurants?.length) {
          setSourceRestaurants(data.restaurants.map((restaurant) => mapRestaurant(restaurant)));
        }
      })
      .catch(() => setSourceRestaurants(restaurants));
  }, [vegMode]);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 260);
    return () => clearTimeout(timer);
  }, [category, quickFilter, vegMode]);

  const visibleRestaurants = useMemo(
    () => sourceRestaurants.filter((restaurant) => restaurantMatches(restaurant, category, vegMode, quickFilter)),
    [sourceRestaurants, category, vegMode, quickFilter]
  );

  return (
    <PageTransition>
      <div className="space-y-6">
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-black text-slate-950">What are you craving?</h1>
            {vegMode && (
              <span className="rounded-full bg-[#1D9E75] px-4 py-2 text-sm font-black text-white">
                Showing Veg Only 🌿
              </span>
            )}
          </div>
          <CategoryChips categories={categories} activeCategory={category} onChange={setCategory} />
        </section>

        <section className="flex gap-3 overflow-x-auto pb-1 hide-scrollbar">
          <button
            className={`btn-secondary min-w-max rounded-full ${quickFilter ? "border-brand-600 bg-brand-50" : ""}`}
            onClick={() => setQuickFilter("")}
          >
            <Filter size={17} /> Filters
          </button>
          {quickFilters.map((item) => (
            <button
              key={item}
              onClick={() => setQuickFilter((current) => (current === item ? "" : item))}
              className={`min-w-max rounded-full border px-4 py-2 text-sm font-bold transition ${
                quickFilter === item
                  ? "border-brand-600 bg-brand-600 text-white"
                  : "border-gray-100 bg-white text-slate-700 hover:border-brand-200"
              }`}
            >
              {item}
            </button>
          ))}
        </section>

        <section>
          <h2 className="mb-4 text-2xl font-black text-slate-950">Recommended for you</h2>
          {loading ? (
            <ListSkeleton />
          ) : visibleRestaurants.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleRestaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          ) : (
            <EmptyState title="No restaurants found" text="Try another search or category." />
          )}
        </section>
      </div>
    </PageTransition>
  );
}
