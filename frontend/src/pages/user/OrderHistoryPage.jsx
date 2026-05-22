import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/api";
import { currency, dateTime } from "../../utils/format";
import { useCart } from "../../context/CartContext";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import Spinner from "../../components/ui/Spinner";

export default function OrderHistoryPage() {
  const navigate = useNavigate();
  const { reorder } = useCart();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/orders/my")
      .then(({ data }) => setOrders(data.orders))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black text-slate-950">Order History</h1>
      {orders.length ? (
        orders.map((order) => (
          <article key={order._id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="font-black text-slate-950">{order.restaurantId?.name || "Restaurant"}</h3>
                <p className="mt-1 text-sm text-slate-500">{order.items.map((item) => `${item.quantity}x ${item.name}`).join(", ")}</p>
                <p className="mt-2 text-sm font-bold text-slate-500">{dateTime(order.createdAt)}</p>
              </div>
              <div className="text-right">
                <Badge value={order.orderStatus} />
                <p className="mt-3 text-lg font-black">{currency(order.totalAmount)}</p>
              </div>
            </div>
            <div className="mt-4 flex gap-3">
              <button
                className="btn-primary"
                onClick={() => {
                  reorder(order);
                  navigate("/cart");
                }}
              >
                Reorder
              </button>
              <button className="btn-secondary" onClick={() => navigate(`/orders/${order._id}`)}>
                Track
              </button>
            </div>
          </article>
        ))
      ) : (
        <EmptyState title="No orders yet" text="Your placed orders will appear here." />
      )}
    </div>
  );
}
