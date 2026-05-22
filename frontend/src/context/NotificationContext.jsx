import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import toast from "react-hot-toast";
import api, { SOCKET_URL } from "../utils/api";
import { useAuth } from "./AuthContext";
import { statusLabel } from "../utils/format";
import { useCartStore } from "../stores";

const NotificationContext = createContext(null);
const storageKey = "hunger-notifications";

const loadStored = () => {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || "[]");
  } catch (error) {
    return [];
  }
};

const eventTitle = {
  orderStatusUpdated: "Order update",
  reservationStatusUpdated: "Reservation update",
  reservationMessage: "Reservation chat",
  supportMessage: "Support reply",
  orderCreated: "New order",
  reservationCreated: "New reservation",
  supportTicketCreated: "Support request"
};

export function NotificationProvider({ children }) {
  const { token, user } = useAuth();
  const clearActiveOrder = useCartStore((state) => state.clearActiveOrder);
  const [notifications, setNotifications] = useState(loadStored);

  const pushNotification = (type, message, meta = {}) => {
    const next = {
      id: `${type}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      type,
      title: eventTitle[type] || "Hunger update",
      message,
      meta,
      read: false,
      createdAt: new Date().toISOString()
    };
    setNotifications((current) => [next, ...current].slice(0, 60));
    toast(message);
  };

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    if (!token) return undefined;

    let socket;
    let cancelled = false;

    const connect = async () => {
      try {
        const currentUser = user || (await api.get("/auth/me")).data.user;
        if (cancelled || !currentUser?._id) return;

        socket = io(SOCKET_URL, { transports: ["websocket", "polling"] });
        socket.emit("joinUser", currentUser._id);

        if (currentUser.role === "restaurant_admin") {
          try {
            const dashboard = await api.get("/admin/restaurant/dashboard");
            if (dashboard.data.restaurant?._id) {
              socket.emit("joinRestaurant", dashboard.data.restaurant._id);
            }
          } catch (error) {
            // The profile drawer handles the missing restaurant state visually.
          }
        }

        socket.on("orderStatusUpdated", (payload) => {
          if (["delivered", "cancelled"].includes(String(payload.status || "").toLowerCase())) {
            clearActiveOrder(payload.orderId);
          }
          pushNotification(
            "orderStatusUpdated",
            `Order ${String(payload.orderId).slice(-6)} is now ${statusLabel(payload.status)}`,
            payload
          );
        });
        socket.on("reservationStatusUpdated", (payload) => {
          pushNotification(
            "reservationStatusUpdated",
            `Reservation ${String(payload.reservationId).slice(-6)} is ${statusLabel(payload.status)}`,
            payload
          );
        });
        socket.on("reservationMessage", (payload) => {
          pushNotification("reservationMessage", payload.message?.message || "New reservation message", payload);
        });
        socket.on("supportMessage", (payload) => {
          pushNotification("supportMessage", payload.message?.message || "New support message", payload);
        });
        socket.on("orderCreated", (payload) => {
          pushNotification("orderCreated", `New order ${String(payload.orderId).slice(-6)} arrived`, payload);
        });
        socket.on("reservationCreated", (payload) => {
          pushNotification("reservationCreated", `New reservation ${String(payload.reservationId).slice(-6)} arrived`, payload);
        });
        socket.on("supportTicketCreated", (payload) => {
          pushNotification("supportTicketCreated", payload.subject || "New support request", payload);
        });
      } catch (error) {
        // Keep the app usable when the backend is offline.
      }
    };

    connect();
    return () => {
      cancelled = true;
      socket?.disconnect();
    };
  }, [clearActiveOrder, token, user?._id, user?.role]);

  const unreadCount = notifications.filter((notification) => !notification.read).length;

  const value = useMemo(
    () => ({
      notifications,
      unreadCount,
      pushNotification,
      markAllRead: () =>
        setNotifications((current) => current.map((notification) => ({ ...notification, read: true }))),
      clearNotifications: () => setNotifications([])
    }),
    [notifications, unreadCount]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export const useNotifications = () => useContext(NotificationContext);
