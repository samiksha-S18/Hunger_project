import { Link } from "react-router-dom";
import { Clock, Star, Users } from "lucide-react";
import SafeImage from "./ui/SafeImage";
import { fallbackFood, foodImage } from "../utils/constants";
import { currency } from "../utils/format";
import { FoodMark } from "./common";

export default function RestaurantCard({ restaurant }) {
  return (
    <Link
      to={`/restaurant/${restaurant.id}`}
      className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-soft"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-brand-50">
        <SafeImage
          src={restaurant.image || foodImage(restaurant.name)}
          fallback={fallbackFood}
          alt={restaurant.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-black text-brand-700 shadow-sm">
          {restaurant.deliveryTime}
        </span>
        {restaurant.isVeg && (
          <span className="absolute right-3 top-3 rounded-full bg-[#1D9E75] px-3 py-1 text-xs font-black text-white">
            Pure Veg
          </span>
        )}
      </div>
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="line-clamp-1 text-lg font-black text-slate-950">{restaurant.name}</h3>
            <p className="mt-1 line-clamp-1 text-sm text-slate-500">{restaurant.cuisine.join(", ")}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#1D9E75] px-2.5 py-1 text-xs font-black text-white">
            <Star size={13} fill="white" />
            {restaurant.rating.toFixed(1)}
          </span>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-bold text-slate-600">
          <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-brand-700">
            <Clock size={13} /> {restaurant.deliveryTime}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1">
            <Users size={13} /> {currency(restaurant.priceForTwo)} for two
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1">
            <FoodMark isVeg={restaurant.isVeg} size="sm" />
            {restaurant.isVeg ? "Veg kitchen" : "Veg & non-veg"}
          </span>
        </div>
      </div>
    </Link>
  );
}
