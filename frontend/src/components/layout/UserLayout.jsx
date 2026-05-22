import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, MapPinned, MapPin, Search, ShoppingCart } from "lucide-react";
import { selectCartCount, selectDefaultAddress, useCartStore, useUserStore } from "../../stores";
import { useNotifications } from "../../context/NotificationContext";
import useActiveOrderCount from "../../hooks/useActiveOrderCount";
import { initials } from "../../utils/format";
import AIAssistant from "../AIAssistant";
import CartFloatingButton from "../CartFloatingButton";
import SafeImage from "../ui/SafeImage";

export default function UserLayout() {
  const navigate = useNavigate();
  const profile = useUserStore((state) => state.profile);
  const address = useUserStore(selectDefaultAddress);
  const notifications = useNotifications();
  const cartCount = useCartStore(selectCartCount);
  const [query, setQuery] = useState("");
  const [assistantOpen, setAssistantOpen] = useState(false);
  const activeOrderCount = useActiveOrderCount();

  const navClass = ({ isActive }) =>
    `relative py-2 text-sm font-black transition ${
      isActive ? "text-brand-700 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-brand-600" : "text-slate-600 hover:text-brand-700"
    }`;

  const submitSearch = (event) => {
    event.preventDefault();
    const nextQuery = query.trim();
    navigate(nextQuery ? `/restaurants?search=${encodeURIComponent(nextQuery)}` : "/restaurants");
  };

  return (
    <div className="app-shell">
      <header className="sticky top-0 z-30 border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <Link to="/" className="text-2xl font-black text-brand-700">
            Hunger 😋
            </Link>
            <button
              type="button"
              onClick={() => setAssistantOpen(true)}
              className="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-brand-700 transition hover:bg-brand-100"
              aria-label="Open Hunger assistant"
              title="Hunger assistant"
            >
              <span className="text-lg">🤖</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => navigate("/profile/account")}
            className="order-3 flex min-w-0 flex-1 items-center justify-between gap-3 rounded-full border border-brand-100 bg-brand-50 px-4 py-2 text-left shadow-sm sm:order-none sm:max-w-xs"
            aria-label="Change delivery location"
          >
            <span className="flex min-w-0 items-center gap-2">
              <MapPin className="shrink-0 text-brand-600" size={18} />
              <span className="min-w-0">
                <span className="block text-xs font-black uppercase text-brand-700">
                  {address?.label || "Location"}
                </span>
                <span className="block truncate text-sm font-semibold text-slate-600">
                  {address?.fullAddress || "Add delivery address"}
                </span>
              </span>
            </span>
            <ChevronDown className="shrink-0 text-slate-500" size={17} />
          </button>

          <form
            onSubmit={submitSearch}
            className="order-4 flex h-11 min-w-[220px] flex-1 items-center gap-2 rounded-full border border-gray-100 bg-white px-4 shadow-sm sm:order-none lg:max-w-sm"
          >
            <Search className="shrink-0 text-brand-600" size={19} />
            <input
              className="w-full min-w-0 bg-transparent text-sm font-semibold outline-none"
              placeholder="Search restaurants or dishes"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <button type="submit" className="sr-only">
              Search
            </button>
          </form>

          <nav className="order-5 flex w-full items-center justify-center gap-5 md:gap-7 lg:order-none lg:w-auto">
            <NavLink to="/" className={navClass}>
              Home
            </NavLink>
            <NavLink to="/restaurants" className={navClass}>
              Restaurants
            </NavLink>
            <NavLink to="/reviews" className={navClass}>
              Reviews
            </NavLink>
            <NavLink to="/live-orders" className={navClass}>
              Live Orders
            </NavLink>
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={() => {
                notifications?.markAllRead();
                navigate("/profile/notifications");
              }}
              className="relative grid h-11 w-11 place-items-center rounded-full bg-white text-brand-700 ring-1 ring-brand-100 transition hover:bg-brand-50"
              aria-label="Open notifications"
            >
              <Bell size={20} />
              {notifications?.unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-danger-500 px-1 text-[10px] font-black text-white">
                  {notifications.unreadCount}
                </span>
              )}
            </button>
            {activeOrderCount > 0 && (
              <button
                onClick={() => navigate("/live-orders")}
                className="relative grid h-11 w-11 place-items-center rounded-full bg-white text-brand-700 ring-1 ring-brand-100 transition hover:bg-brand-50"
                aria-label="Open live order map"
                title="Live order map"
              >
                <MapPinned size={20} />
                <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-[#1D9E75] px-1 text-[10px] font-black text-white">
                  {activeOrderCount}
                </span>
              </button>
            )}
            <button
              onClick={() => navigate("/cart")}
              className="relative grid h-11 w-11 place-items-center rounded-full bg-white text-brand-700 ring-1 ring-brand-100 transition hover:bg-brand-50"
              aria-label="Open cart"
              title="Cart"
            >
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-black text-white">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              onClick={() => navigate("/profile")}
              className="grid h-11 w-11 place-items-center overflow-hidden rounded-full bg-brand-50 text-sm font-black text-brand-700 ring-2 ring-white"
              aria-label="Open profile"
            >
              {profile.avatar ? (
                <SafeImage src={profile.avatar} fallback="https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=300&q=80" alt={profile.fullName} className="h-full w-full object-cover" />
              ) : (
                initials(profile.fullName)
              )}
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-5">
        <Outlet />
      </main>
      <CartFloatingButton activeOrderCount={activeOrderCount} />
      <AIAssistant open={assistantOpen} onClose={() => setAssistantOpen(false)} />
    </div>
  );
}
