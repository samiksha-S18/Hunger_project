import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { MapContainer, Marker, Polyline, TileLayer } from "react-leaflet";
import L from "leaflet";
import { Phone, Star } from "lucide-react";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { orderSteps } from "../../utils/constants";
import api, { SOCKET_URL, getErrorMessage } from "../../utils/api";
import { currency } from "../../utils/format";
import { mapOrder } from "../../utils/restaurantMapper";
import { useCartStore, useOrderStore } from "../../stores";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import { PageTransition } from "../../components/common";

const divIcon = (label, color = "#6C3FD4") =>
  L.divIcon({
    html: `<div style="display:grid;place-items:center;width:34px;height:34px;border-radius:999px;background:white;border:2px solid ${color};font-size:18px;box-shadow:0 8px 22px rgba(0,0,0,.15)">${label}</div>`,
    className: "",
    iconSize: [34, 34],
    iconAnchor: [17, 17]
  });

const interpolate = (from, to, amount) => [
  from[0] + (to[0] - from[0]) * amount,
  from[1] + (to[1] - from[1]) * amount
];

const statusIndex = (status, trackingStep) => {
  if (status === "Cancelled") return -1;
  if (Number.isInteger(trackingStep)) return trackingStep;
  return Math.max(0, orderSteps.findIndex(([value]) => value === status));
};

export default function OrderTrackingPage() {
  const { id } = useParams();
  const storedOrder = useOrderStore((state) => state.orders.find((entry) => entry.id === id));
  const [liveOrder, setLiveOrder] = useState(null);
  const order = liveOrder || storedOrder;
  const advanceOrderStep = useOrderStore((state) => state.advanceOrderStep);
  const cancelOrder = useOrderStore((state) => state.cancelOrder);
  const clearActiveOrder = useCartStore((state) => state.clearActiveOrder);
  const [secondsLeft, setSecondsLeft] = useState((order?.estimatedMinutes || 40) * 60);
  const [motionTick, setMotionTick] = useState(0);

  const currentIndex = statusIndex(order?.status, order?.trackingStep);

  useEffect(() => {
    if (!order || order.orderStatus || order.status === "Cancelled" || order.status === "Delivered") return;
    const timer = setInterval(() => advanceOrderStep(order.id), 15000);
    return () => clearInterval(timer);
  }, [order, advanceOrderStep]);

  useEffect(() => {
    let active = true;
    api
      .get(`/orders/${id}`)
      .then(({ data }) => {
        if (active) setLiveOrder(mapOrder(data.order));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    const socket = io(SOCKET_URL, { transports: ["websocket", "polling"] });
    socket.emit("joinOrder", id);
    socket.on("orderStatusUpdated", (payload) => {
      if (String(payload.orderId) === String(id)) {
        api
          .get(`/orders/${id}`)
          .then(({ data }) => setLiveOrder(mapOrder(data.order)))
          .catch(() => {});
      }
    });
    return () => socket.disconnect();
  }, [id]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((current) => Math.max(0, current - 1));
      setMotionTick((current) => current + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (order?.status === "Delivered" || order?.status === "Cancelled") {
      clearActiveOrder(order.id);
    }
  }, [order?.id, order?.status, clearActiveOrder]);

  const positions = useMemo(() => {
    const restaurant = order?.restaurantLocation || { lat: 12.9759, lng: 77.6053 };
    const address = order?.deliveryAddress || { lat: 12.9716, lng: 77.5946 };
    const from = [restaurant.lat, restaurant.lng];
    const to = [address.lat, address.lng];
    const baseProgress = currentIndex <= 0 ? 0.18 : currentIndex === 1 ? 0.38 : currentIndex === 2 ? 0.58 : 1;
    const movingProgress = currentIndex === 2 ? Math.min(0.95, baseProgress + (motionTick % 15) * 0.025) : baseProgress;
    const partner = interpolate(from, to, movingProgress);
    return { from, partner, to };
  }, [order, currentIndex, motionTick]);

  if (!order) return <EmptyState title="Order not found" text="Placed orders can be tracked from profile order history." />;

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  const canCancel = currentIndex === 0 || currentIndex === 1;

  return (
    <PageTransition>
      <div className="space-y-5">
        <section className="h-[46vh] min-h-[340px] overflow-hidden rounded-2xl border border-gray-100 bg-white p-3 shadow-sm">
          <MapContainer center={positions.partner} zoom={13} scrollWheelZoom={false}>
            <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={positions.from} icon={divIcon("🍽️")} />
            <Marker position={positions.partner} icon={divIcon("🛵", "#D946A8")} />
            <Marker position={positions.to} icon={divIcon("🏠", "#1D9E75")} />
            <Polyline positions={[positions.from, positions.partner, positions.to]} pathOptions={{ color: "#6C3FD4", weight: 5 }} />
          </MapContainer>
        </section>

        <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-sm font-black uppercase text-brand-600">Order #{order.id}</p>
                <h1 className="mt-1 text-2xl font-black text-slate-950">Live Order Tracking</h1>
              </div>
              <Badge value={order.status}>{order.status}</Badge>
            </div>

            <div className="mt-6 grid gap-4">
              {orderSteps.map(([status, label, icon], index) => {
                const done = currentIndex >= index;
                const active = currentIndex === index;
                return (
                  <div key={status} className="flex gap-3">
                    <div
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full font-black ${
                        done ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-400"
                      } ${active && index === 1 ? "animate-pulse" : ""}`}
                    >
                      {done ? icon : index + 1}
                    </div>
                    <div>
                      <p className={`font-black ${done ? "text-slate-950" : "text-slate-500"}`}>{label}</p>
                      <p className="text-sm text-slate-500">{active ? "Active now" : done ? "Completed" : "Waiting"}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {canCancel && (
              <button
                className="btn-danger mt-6"
                onClick={async () => {
                  if (order._id) {
                    try {
                      const { data } = await api.put(`/orders/${order._id}/cancel`);
                      setLiveOrder(mapOrder(data.order));
                    } catch (error) {
                      toast.error(getErrorMessage(error));
                      return;
                    }
                  } else {
                    cancelOrder(order.id);
                  }
                  clearActiveOrder();
                  toast.success("Order cancelled");
                }}
              >
                Cancel Order
              </button>
            )}
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-black text-slate-950">{order.restaurantName}</h2>
              <p className="mt-2 text-sm text-slate-500">{order.items.map((item) => `${item.quantity}x ${item.name}`).join(", ")}</p>
              <p className="mt-3 text-lg font-black">{currency(order.totalAmount)}</p>
              <p className="mt-2 text-sm font-bold text-brand-700">ETA countdown: {minutes}:{seconds}</p>
            </div>
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-black text-slate-950">Delivery Partner</h2>
              <div className="mt-3 flex items-center justify-between gap-3">
                <div>
                  <p className="font-black">Arjun Rao</p>
                  <p className="flex items-center gap-1 text-sm text-slate-500"><Star size={15} fill="#F59E0B" className="text-amber-500" /> 4.8 rating</p>
                </div>
                <button className="grid h-11 w-11 place-items-center rounded-full bg-brand-50 text-brand-700" aria-label="Call delivery partner">
                  <Phone size={19} />
                </button>
              </div>
            </div>
          </aside>
        </section>
      </div>
    </PageTransition>
  );
}
