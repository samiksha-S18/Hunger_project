import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { selectCartCount, useCartStore } from "../stores";

export default function CartFloatingButton({ activeOrderCount = 0 }) {
  const itemCount = useCartStore(selectCartCount);
  const target = itemCount ? "/cart" : activeOrderCount ? "/live-orders" : "/cart";

  return (
    <Link
      to={target}
      className="fixed bottom-5 right-5 z-40 inline-flex min-h-14 items-center gap-3 rounded-full bg-brand-600 px-5 py-3 font-black text-white shadow-soft transition hover:bg-brand-700"
      aria-label={itemCount ? "Open cart" : activeOrderCount ? "Track active orders" : "Open cart"}
    >
      <span className="relative">
        <ShoppingBag size={21} />
        {activeOrderCount > 0 && (
          <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-accent-500 ring-2 ring-white">
            <span className="absolute inset-0 animate-ping rounded-full bg-accent-500" />
          </span>
        )}
      </span>
      {itemCount ? (
        <span>😊 Cart ({itemCount})</span>
      ) : activeOrderCount ? (
        <span>🗺️ Track ({activeOrderCount})</span>
      ) : (
        <span>😋 Hungry?</span>
      )}
    </Link>
  );
}
