import { create } from "zustand";
import { persist } from "zustand/middleware";
import { pastOrders, pastReservations } from "../data/users";

const makeOrderId = () => `HUN-${Math.floor(100000 + Math.random() * 900000)}`;

export const useOrderStore = create(
  persist(
    (set, get) => ({
      orders: pastOrders,
      reservations: pastReservations,
      addOrder: (order) => {
        const nextOrder = {
          ...order,
          id: order.id || makeOrderId(),
          createdAt: order.createdAt || new Date().toISOString(),
          status: order.status || "Confirmed",
          trackingStep: order.trackingStep || 0,
          estimatedMinutes: order.estimatedMinutes || 40
        };
        set((state) => ({ orders: [nextOrder, ...state.orders] }));
        return nextOrder;
      },
      addReservation: (reservation) => {
        const nextReservation = {
          ...reservation,
          id: reservation.id || `res-${Date.now()}`,
          status: reservation.status || "Confirmed"
        };
        set((state) => ({ reservations: [nextReservation, ...state.reservations] }));
        return nextReservation;
      },
      updateOrder: (id, updates) =>
        set((state) => ({
          orders: state.orders.map((order) => (order.id === id ? { ...order, ...updates } : order))
        })),
      advanceOrderStep: (id) => {
        const order = get().orders.find((entry) => entry.id === id);
        if (!order) return;
        const nextStep = Math.min((order.trackingStep || 0) + 1, 3);
        const status = ["Confirmed", "Preparing", "Out for Delivery", "Delivered"][nextStep];
        get().updateOrder(id, { trackingStep: nextStep, status });
      },
      cancelOrder: (id) => get().updateOrder(id, { status: "Cancelled", trackingStep: -1 })
    }),
    {
      name: "hunger-order-store"
    }
  )
);
