import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search } from "lucide-react";
import { categories, restaurants } from "../../data/restaurants";
import { useUserStore } from "../../stores";
import api from "../../utils/api";
import { mapRestaurant } from "../../utils/restaurantMapper";
import RestaurantCard from "../../components/RestaurantCard";
import EmptyState from "../../components/ui/EmptyState";
import { CategoryChips, ListSkeleton, PageTransition } from "../../components/common";

export default function RestaurantsPage() {
  const [searchParams] = useSearchParams();
  const vegMode = useUserStore((state) => state.preferences.vegMode);
  const [sourceRestaurants, setSourceRestaurants] = useState(restaurants);
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState("All");
  const [rating, setRating] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
  }, [searchParams]);

  useEffect(() => {
    api
      .get("/restaurants", {
        params: {
          search: search.trim() || undefined,
          cuisine: category !== "All" ? category : undefined,
          veg: vegMode ? "true" : undefined,
          rating: rating || undefined
        }
      })
      .then(({ data }) => {
        if (data.restaurants?.length) {
          setSourceRestaurants(data.restaurants.map((restaurant) => mapRestaurant(restaurant)));
        } else {
          setSourceRestaurants([]);
        }
      })
      .catch(() => setSourceRestaurants(restaurants));
  }, [search, category, rating, vegMode]);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 220);
    return () => clearTimeout(timer);
  }, [search, category, rating, vegMode]);

  const visibleRestaurants = useMemo(() => {
    const query = search.trim().toLowerCase();
    return sourceRestaurants.filter((restaurant) => {
      const categoryMatch =
        category === "All" ||
        restaurant.cuisine.includes(category) ||
        restaurant.menu.some((item) => item.category === category);
      const vegMatch = !vegMode || restaurant.menu.some((item) => item.isVeg);
      const ratingMatch = !rating || restaurant.rating >= Number(rating);
      const searchMatch =
        !query ||
        restaurant.name.toLowerCase().includes(query) ||
        restaurant.cuisine.join(" ").toLowerCase().includes(query) ||
        restaurant.menu.some((item) => item.name.toLowerCase().includes(query));

      return categoryMatch && vegMatch && ratingMatch && searchMatch;
    });
  }, [sourceRestaurants, search, category, rating, vegMode]);

  return (
    <PageTransition>
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-black text-slate-950">Restaurants</h1>
            <p className="mt-1 text-slate-500">Find fast kitchens, veg picks, and top-rated meals.</p>
          </div>
          {vegMode && (
            <span className="rounded-full bg-[#1D9E75] px-4 py-2 text-sm font-black text-white">
              Showing Veg Only 🌿
            </span>
          )}
        </div>

        <section className="grid gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm md:grid-cols-[1.1fr_0.45fr]">
          <label className="flex items-center gap-3 rounded-xl border border-brand-100 px-3">
            <Search size={18} className="text-brand-600" />
            <input
              className="h-11 w-full outline-none"
              placeholder="Search restaurants or dishes"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          <select className="input" value={rating} onChange={(event) => setRating(event.target.value)}>
            <option value="">Any rating</option>
            <option value="4.5">4.5+</option>
            <option value="4">4+</option>
            <option value="3.5">3.5+</option>
          </select>
        </section>

        <CategoryChips categories={categories} activeCategory={category} onChange={setCategory} />

        {loading ? (
          <ListSkeleton />
        ) : visibleRestaurants.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleRestaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        ) : (
          <EmptyState title="No matching restaurants" text="Change filters and search again." />
        )}
      </div>
    </PageTransition>
  );
}
