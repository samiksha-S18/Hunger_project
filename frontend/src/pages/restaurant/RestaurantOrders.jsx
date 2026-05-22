import { useCallback, useEffect, useMemo, useState } from "react";
import { Clock, MapPin, Phone, RefreshCw, UserRound } from "lucide-react";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import api, { SOCKET_URL, getErrorMessage } from "../../utils/api";
import { currency, dateTime, statusLabel } from "../../utils/format";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import Spinner from "../../components/ui/Spinner";

const tabs = ["all", "placed", "accepted", "preparing", "out_for_delivery", "delivered", "cancelled"];
const activeStatuses = new Set(["placed", "accepted", "preparing", "out_for_delivery"]);
const actions = {
  placed: [
    ["accepted", "Accept", "btn-primary"],
    ["cancelled", "Decline", "btn-danger"]
  ],
  accepted: [
    ["preparing", "Mark Preparing", "btn-secondary"],
    ["cancelled", "Cancel", "btn-danger"]
  ],
  preparing: [
    ["out_for_delivery", "Out for Delivery", "btn-secondary"],
    ["cancelled", "Cancel", "btn-danger"]
  ],
  out_for_delivery: [["delivered", "Delivered", "btn-primary"]]
};

const orderItemsText = (order) => order.items.map((item) => `${item.quantity}x ${item.name}`).join(", ");

export default function RestaurantOrders() {
  const [orders, setOrders] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [active, setActive] = useState("all");
  const [activeOrderId, setActiveOrderId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const load = useCallback(
    () =>
      api
        .get("/admin/restaurant/orders")
        .then(({ data }) => {
          const nextOrders = data.orders || [];
          setRestaurant(data.restaurant || null);
          setOrders(nextOrders);
          setActiveOrderId((current) =>
            current && nextOrders.some((order) => order._id === current)
              ? current
              : nextOrders[0]?._id || null
          );
        })
        .catch((error) => toast.error(getErrorMessage(error)))
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!restaurant?._id) return undefined;
    const socket = io(SOCKET_URL, { transports: ["websocket", "polling"] });
    socket.emit("joinRestaurant", restaurant._id);
    socket.on("orderCreated", () => {
      toast.success("New order received");
      load();
    });
    socket.on("orderStatusUpdated", () => load());
    return () => socket.disconnect();
  }, [load, restaurant?._id]);

  const counts = useMemo(
    () =>
      orders.reduce(
        (acc, order) => {
          acc.all += 1;
          acc[order.orderStatus] = (acc[order.orderStatus] || 0) + 1;
          return acc;
        },
        { all: 0 }
      ),
    [orders]
  );

  const visible = useMemo(
    () => (active === "all" ? orders : orders.filter((order) => order.orderStatus === active)),
    [orders, active]
  );

  useEffect(() => {
    if (!visible.length) return;
    if (!visible.some((order) => order._id === activeOrderId)) {
      setActiveOrderId(visible[0]._id);
    }
  }, [activeOrderId, visible]);

  const selectedOrder = useMemo(
    () => orders.find((order) => order._id === activeOrderId) || visible[0] || orders[0],
    [activeOrderId, orders, visible]
  );

  const summary = useMemo(
    () => ({
      active: orders.filter((order) => activeStatuses.has(order.orderStatus)).length,
      pending: counts.placed || 0,
      delivered: counts.delivered || 0,
      revenue: orders
        .filter((order) => order.orderStatus !== "cancelled")
        .reduce((sum, order) => sum + order.totalAmount, 0)
    }),
    [counts, orders]
  );

  const updateStatus = async (order, status) => {
    try {
      setUpdatingId(order._id);
      await api.put(`/orders/${order._id}/status`, { status });
      toast.success(`${order.userId?.name || "Customer"} order updated`);
      load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-black uppercase text-brand-600">{restaurant?.name || "Demo restaurant"}</p>
          <h1 className="text-3xl font-black text-slate-950">Orders</h1>
        </div>
        <button className="btn-secondary" onClick={load}>
          <RefreshCw size={17} /> Refresh
        </button>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Active", summary.active],
          ["Pending", summary.pending],
          ["Delivered", summary.delivered],
          ["Revenue", currency(summary.revenue)]
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-black uppercase text-slate-400">{label}</p>
            <p className="mt-2 text-2xl font-black text-slate-950">{value}</p>
          </div>
        ))}
      </section>

      <div className="flex gap-2 overflow-x-auto hide-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActive(tab)}
            className={`min-w-max rounded-full px-4 py-2 text-sm font-black ${
              active === tab ? "bg-brand-600 text-white" : "bg-white text-slate-700 ring-1 ring-slate-200"
            }`}
          >
            {tab === "all" ? "All" : statusLabel(tab)} ({counts[tab] || 0})
          </button>
        ))}
      </div>

      <section className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-3">
          {visible.length ? (
            visible.map((order) => {
              const isSelected = selectedOrder?._id === order._id;
              const orderActions = actions[order.orderStatus] || [];
              return (
                <article
                  key={order._id}
                  className={`rounded-lg border bg-white p-4 shadow-sm transition ${
                    isSelected ? "border-brand-400 ring-2 ring-brand-100" : "border-slate-200"
                  }`}
                >
                  <button className="w-full text-left" onClick={() => setActiveOrderId(order._id)}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-slate-400">#{order._id}</p>
                        <h2 className="mt-1 font-black text-slate-950">{order.userId?.name || "Customer"}</h2>
                        <p className="mt-2 line-clamp-2 text-sm text-slate-600">{orderItemsText(order)}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <Badge value={order.orderStatus}>{statusLabel(order.orderStatus)}</Badge>
                        <p className="mt-2 font-black">{currency(order.totalAmount)}</p>
                      </div>
                    </div>
                    <p className="mt-3 flex items-center gap-2 text-xs font-bold text-slate-500">
                      <Clock size={14} className="text-brand-600" /> {dateTime(order.createdAt)}
                    </p>
                  </button>
                  {orderActions.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {orderActions.map(([status, label, className]) => (
                        <button
                          key={status}
                          className={`${className} px-3 py-2 text-sm`}
                          disabled={updatingId === order._id}
                          onClick={() => updateStatus(order, status)}
                        >
                          {updatingId === order._id ? "Updating..." : label}
                        </button>
                      ))}
                    </div>
                  )}
                </article>
              );
            })
          ) : (
            <EmptyState title="No orders in this tab" />
          )}
        </div>

        <aside className="h-max rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          {selectedOrder ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-black uppercase text-brand-600">Selected order</p>
                  <h2 className="mt-1 text-2xl font-black text-slate-950">#{selectedOrder._id}</h2>
                  <p className="mt-2 text-sm font-bold text-slate-500">{dateTime(selectedOrder.createdAt)}</p>
                </div>
                <Badge value={selectedOrder.orderStatus}>{statusLabel(selectedOrder.orderStatus)}</Badge>
              </div>

              <div className="grid gap-3 text-sm font-semibold text-slate-600 sm:grid-cols-2">
                <p className="flex items-center gap-2">
                  <UserRound size={16} className="text-brand-600" />
                  {selectedOrder.userId?.name || "Customer"}
                </p>
                {selectedOrder.userId?.phone && (
                  <a className="flex items-center gap-2 text-brand-700" href={`tel:${selectedOrder.userId.phone}`}>
                    <Phone size={16} /> {selectedOrder.userId.phone}
                  </a>
                )}
                {selectedOrder.deliveryAddress?.fullAddress && (
                  <p className="flex items-start gap-2 sm:col-span-2">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-brand-600" />
                    {selectedOrder.deliveryAddress.fullAddress}
                  </p>
                )}
              </div>

              <div>
                <h3 className="font-black text-slate-950">Items</h3>
                <div className="mt-3 divide-y divide-slate-100">
                  {selectedOrder.items.map((item) => (
                    <div key={`${item.menuItemId || item.name}-${item.quantity}`} className="flex items-center justify-between gap-3 py-3">
                      <div>
                        <p className="font-bold text-slate-950">{item.quantity}x {item.name}</p>
                        <p className="text-sm text-slate-500">{currency(item.price)} each</p>
                      </div>
                      <p className="font-black">{currency(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex justify-between border-t border-slate-100 pt-3 text-lg font-black">
                  <span>Total</span>
                  <span>{currency(selectedOrder.totalAmount)}</span>
                </div>
              </div>

              {selectedOrder.specialInstructions && (
                <p className="rounded-lg bg-amber-50 p-3 text-sm font-bold text-amber-800">
                  Note: {selectedOrder.specialInstructions}
                </p>
              )}

              {(selectedOrder.customerAllergies?.length || selectedOrder.userId?.allergies?.length) ? (
                <p className="rounded-lg bg-red-50 p-3 text-sm font-bold text-red-700">
                  Allergies: {(selectedOrder.customerAllergies?.length ? selectedOrder.customerAllergies : selectedOrder.userId?.allergies).join(", ")}
                </p>
              ) : null}

              {selectedOrder.statusHistory?.length > 0 && (
                <div>
                  <h3 className="font-black text-slate-950">Status Timeline</h3>
                  <div className="mt-3 space-y-2">
                    {selectedOrder.statusHistory.map((entry, index) => (
                      <div key={`${entry.status}-${entry.updatedAt}-${index}`} className="flex items-center justify-between gap-3 text-sm">
                        <span className="font-bold text-slate-700">{statusLabel(entry.status)}</span>
                        <span className="text-slate-500">{dateTime(entry.updatedAt)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(actions[selectedOrder.orderStatus] || []).length > 0 && (
                <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4">
                  {actions[selectedOrder.orderStatus].map(([status, label, className]) => (
                    <button
                      key={status}
                      className={className}
                      disabled={updatingId === selectedOrder._id}
                      onClick={() => updateStatus(selectedOrder, status)}
                    >
                      {updatingId === selectedOrder._id ? "Updating..." : label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <EmptyState title="Select an order" />
          )}
        </aside>
      </section>
    </div>
  );
}
