import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MapContainer, Marker, Polyline, TileLayer } from "react-leaflet";
import L from "leaflet";
import { Clock, ExternalLink, MapPin } from "lucide-react";
import { io } from "socket.io-client";
import { useAuth } from "../../context/AuthContext";
import { useCartStore, useOrderStore } from "../../stores";
import api, { SOCKET_URL } from "../../utils/api";
import { currency } from "../../utils/format";
import { mapOrder } from "../../utils/restaurantMapper";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import { PageTransition } from "../../components/common";

const terminalStatuses = new Set(["Delivered", "Cancelled", "delivered", "cancelled"]);

const divIcon = (label, color = "#6C3FD4") =>
  L.divIcon({
    html: `<div style="display:grid;place-items:center;width:30px;height:30px;border-radius:999px;background:white;border:2px solid ${color};font-size:16px;box-shadow:0 8px 20px rgba(0,0,0,.14)">${label}</div>`,
    className: "",
    iconSize: [30, 30],
    iconAnchor: [15, 15]
  });

const interpolate = (from, to, amount) => [
  from[0] + (to[0] - from[0]) * amount,
  from[1] + (to[1] - from[1]) * amount
];

const statusIndex = (status, trackingStep) => {
  if (status === "Cancelled") return -1;
  if (Number.isInteger(trackingStep)) return trackingStep;
  if (status === "Preparing") return 1;
  if (status === "Out for Delivery") return 2;
  if (status === "Delivered") return 3;
  return 0;
};

function MiniOrderMap({ order, tick }) {
  const currentIndex = statusIndex(order.status, order.trackingStep);
  const restaurant = order.restaurantLocation || { lat: 28.495, lng: 77.088 };
  const address = order.deliveryAddress || { lat: 28.6315, lng: 77.2167 };
  const from = [restaurant.lat, restaurant.lng];
  const to = [address.lat, address.lng];
  const baseProgress = currentIndex <= 0 ? 0.16 : currentIndex === 1 ? 0.42 : currentIndex === 2 ? 0.68 : 1;
  const movingProgress = currentIndex === 2 ? Math.min(0.96, baseProgress + (tick % 16) * 0.018) : baseProgress;
  const partner = interpolate(from, to, movingProgress);

  return (
    <div className="h-60 overflow-hidden rounded-xl border border-gray-100">
      <MapContainer center={partner} zoom={12} scrollWheelZoom={false}>
        <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Marker position={from} icon={divIcon("🍽️")} />
        <Marker position={partner} icon={divIcon("🛵", "#D946A8")} />
        <Marker position={to} icon={divIcon("🏠", "#1D9E75")} />
        <Polyline positions={[from, partner, to]} pathOptions={{ color: "#6C3FD4", weight: 4 }} />
      </MapContainer>
    </div>
  );
}

export default function LiveOrdersPage() {
  const { isAuthenticated, user } = useAuth();
  const storedOrders = useOrderStore((state) => state.orders);
  const activeOrderId = useCartStore((state) => state.activeOrderId);
  const activeOrderIds = useCartStore((state) => state.activeOrderIds || []);
  const clearActiveOrder = useCartStore((state) => state.clearActiveOrder);
  const [apiOrders, setApiOrders] = useState([]);
  const [loading, setLoading] = useState(Boolean(isAuthenticated));
  const [tick, setTick] = useState(0);

  const knownActiveIds = useMemo(
    () => [...new Set([...(activeOrderIds || []), activeOrderId].filter(Boolean))],
    [activeOrderId, activeOrderIds]
  );

  const loadOrders = useCallback(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return Promise.resolve();
    }

    setLoading(true);
    return api
      .get("/orders/my")
      .then(({ data }) => setApiOrders((data.orders || []).map(mapOrder)))
      .catch(() => setApiOrders([]))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const liveOrders = useMemo(() => {
    const byId = new Map();
    apiOrders
      .filter((order) => !terminalStatuses.has(order.status))
      .forEach((order) => byId.set(order.id, order));

    storedOrders
      .filter((order) => knownActiveIds.includes(order.id) && !terminalStatuses.has(order.status))
      .forEach((order) => {
        if (!byId.has(order.id)) byId.set(order.id, order);
      });

    return Array.from(byId.values()).sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [apiOrders, knownActiveIds, storedOrders]);

  useEffect(() => {
    apiOrders
      .filter((order) => terminalStatuses.has(order.status))
      .forEach((order) => clearActiveOrder(order.id));
  }, [apiOrders, clearActiveOrder]);

  useEffect(() => {
    const timer = setInterval(() => setTick((current) => current + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !liveOrders.length) return undefined;
    const socket = io(SOCKET_URL, { transports: ["websocket", "polling"] });
    if (user?._id) socket.emit("joinUser", user._id);
    liveOrders.forEach((order) => socket.emit("joinOrder", order.id));
    socket.on("orderStatusUpdated", () => loadOrders());
    return () => socket.disconnect();
  }, [isAuthenticated, liveOrders, loadOrders, user?._id]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-gray-100 bg-white p-6 text-sm font-bold text-slate-500 shadow-sm">
        Loading live orders...
      </div>
    );
  }

  if (!liveOrders.length) {
    return <EmptyState title="No live orders" text="Placed orders from different restaurants will appear here together." />;
  }

  return (
    <PageTransition>
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-black uppercase text-brand-600">Live map</p>
            <h1 className="text-3xl font-black text-slate-950">Active Orders</h1>
          </div>
          <Link to="/profile/orders" className="btn-secondary">
            Order History <ExternalLink size={17} />
          </Link>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {liveOrders.map((order) => (
            <article key={order.id} className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
              <MiniOrderMap order={order} tick={tick} />
              <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase text-brand-600">Order #{order.id}</p>
                  <h2 className="mt-1 text-xl font-black text-slate-950">{order.restaurantName}</h2>
                  <p className="mt-2 text-sm text-slate-500">{order.items.map((item) => `${item.quantity}x ${item.name}`).join(", ")}</p>
                </div>
                <Badge value={order.status}>{order.status}</Badge>
              </div>
              <div className="mt-4 grid gap-3 text-sm font-semibold text-slate-600 sm:grid-cols-3">
                <p className="flex items-center gap-2">
                  <Clock size={16} className="text-brand-600" /> {order.estimatedMinutes || 40} mins
                </p>
                <p className="flex items-center gap-2">
                  <MapPin size={16} className="text-brand-600" /> {order.deliveryAddress?.label || "Delivery"}
                </p>
                <p className="font-black text-slate-950">{currency(order.totalAmount)}</p>
              </div>
              <Link to={`/order/${order.id}`} className="btn-primary mt-4 w-full">
                Track This Order
              </Link>
            </article>
          ))}
        </div>
      </div>
    </PageTransition>
  );
}
