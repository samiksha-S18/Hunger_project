import { useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import { selectCartSubtotal, useCartStore } from "../../stores";
import { currency } from "../../utils/format";
import { fallbackFood, menuImage } from "../../utils/constants";
import EmptyState from "../../components/ui/EmptyState";
import SafeImage from "../../components/ui/SafeImage";
import { FoodMark, PageTransition } from "../../components/common";

export default function CartPage() {
  const navigate = useNavigate();
  const items = useCartStore((state) => state.items);
  const restaurantName = useCartStore((state) => state.restaurantName);
  const updateQty = useCartStore((state) => state.updateQty);
  const removeItem = useCartStore((state) => state.removeItem);
  const subtotal = useCartStore(selectCartSubtotal);
  const taxes = Math.round(subtotal * 0.05);
  const deliveryFee = items.length ? 30 : 0;
  const total = subtotal + taxes + deliveryFee;

  if (!items.length) {
    return <EmptyState title="Your cart is waiting" text="Pick a restaurant and add something delicious." />;
  }

  return (
    <PageTransition>
      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <section className="space-y-4">
          <div>
            <p className="text-sm font-black uppercase text-brand-600">Step 1</p>
            <h1 className="text-3xl font-black text-slate-950">Cart Review</h1>
          </div>
          {items.map((item) => (
            <article key={item.id} className="grid gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:grid-cols-[96px_1fr_auto]">
              <SafeImage src={item.image || menuImage(item.name)} fallback={fallbackFood} alt={item.name} className="h-24 w-24 rounded-2xl object-cover" />
              <div>
                <div className="flex items-center gap-2">
                  <FoodMark isVeg={item.isVeg} size="sm" />
                  <h3 className="font-black text-slate-950">{item.name}</h3>
                </div>
                <p className="mt-1 text-sm font-bold text-slate-500">{restaurantName}</p>
                <p className="mt-2 font-black">{currency(item.price)}</p>
                <p className="mt-1 text-sm text-slate-500">Subtotal: {currency(item.price * item.quantity)}</p>
              </div>
              <div className="flex items-center gap-2 self-center">
                <button className="grid h-9 w-9 place-items-center rounded-full border border-gray-100" onClick={() => updateQty(item.id, item.quantity - 1)}>
                  <Minus size={15} />
                </button>
                <span className="w-8 text-center font-black">{item.quantity}</span>
                <button className="grid h-9 w-9 place-items-center rounded-full border border-gray-100" onClick={() => updateQty(item.id, item.quantity + 1)}>
                  <Plus size={15} />
                </button>
                <button className="grid h-9 w-9 place-items-center rounded-full text-danger-500 hover:bg-red-50" onClick={() => removeItem(item.id)}>
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))}
        </section>

        <aside className="h-max rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black text-slate-950">Bill Details</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between py-1">
              <span>Item subtotal</span>
              <span className="font-black">{currency(subtotal)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Taxes (5%)</span>
              <span className="font-black">{currency(taxes)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span>Delivery fee</span>
              <span className="font-black">{currency(deliveryFee)}</span>
            </div>
            <div className="mt-3 flex justify-between border-t border-gray-100 pt-4 text-lg font-black">
              <span>Grand total</span>
              <span>{currency(total)}</span>
            </div>
          </div>
          <button className="btn-primary mt-5 w-full" onClick={() => navigate("/checkout")}>
            Proceed to Checkout
          </button>
        </aside>
      </div>
    </PageTransition>
  );
}
