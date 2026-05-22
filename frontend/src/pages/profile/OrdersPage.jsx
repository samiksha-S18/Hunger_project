import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useCartStore, useOrderStore, useUserStore } from "../../stores";
import api from "../../utils/api";
import { currency, dateTime } from "../../utils/format";
import { mapOrder } from "../../utils/restaurantMapper";
import { foodImage } from "../../utils/constants";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import SafeImage from "../../components/ui/SafeImage";
import { AllergyWarningModal } from "../../components/common";

const orderAllergenMatches = (order, allergies) =>
  [
    ...new Set(
      order.items
        .flatMap((item) => item.allergens || [])
        .filter((allergen) => allergies.some((entry) => entry.toLowerCase() === allergen.toLowerCase()))
    )
  ];

export default function OrdersPage() {
  const navigate = useNavigate();
  const storedOrders = useOrderStore((state) => state.orders);
  const [apiOrders, setApiOrders] = useState([]);
  const orders = apiOrders.length ? apiOrders : storedOrders;
  const allergies = useUserStore((state) => state.allergies);
  const addItemsFromOrder = useCartStore((state) => state.addItemsFromOrder);
  const [warning, setWarning] = useState(null);

  useEffect(() => {
    api
      .get("/orders/my")
      .then(({ data }) => setApiOrders((data.orders || []).map(mapOrder)))
      .catch(() => setApiOrders([]));
  }, []);

  const reorder = (order) => {
    addItemsFromOrder(order);
    toast.success("Items added to cart!");
    navigate("/cart");
  };

  if (!orders.length) {
    return <EmptyState title="No orders yet" text="Your past orders will appear here." />;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black text-slate-950">Order History</h1>
      {orders.map((order) => (
        <article key={order.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <SafeImage
                src={order.restaurantLogo || foodImage(order.restaurantName || "restaurant")}
                fallback="https://source.unsplash.com/120x120/?restaurant,food"
                alt=""
                className="h-14 w-14 rounded-2xl object-cover"
              />
              <div>
                <h3 className="font-black text-slate-950">{order.restaurantName}</h3>
                <p className="mt-1 text-sm text-slate-500">{order.items.map((item) => item.name).join(", ")}</p>
                <p className="mt-2 text-sm font-bold text-slate-500">{dateTime(order.createdAt)}</p>
              </div>
            </div>
            <div className="text-right">
              <Badge value={order.status}>{order.status}</Badge>
              <p className="mt-3 text-lg font-black">{currency(order.totalAmount)}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              className="btn-primary"
              onClick={() => {
                const matches = orderAllergenMatches(order, allergies);
                if (matches.length) setWarning({ order, matches });
                else reorder(order);
              }}
            >
              Reorder
            </button>
            <button className="btn-secondary" onClick={() => navigate(`/order/${order.id}`)}>
              Track
            </button>
          </div>
        </article>
      ))}
      <AllergyWarningModal
        warning={warning}
        onProceed={() => {
          reorder(warning.order);
          setWarning(null);
        }}
        onRemove={() => setWarning(null)}
      />
    </div>
  );
}
