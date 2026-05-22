import { create } from "zustand";
import { persist } from "zustand/middleware";
import toast from "react-hot-toast";
import { useActionHistoryStore } from "./actionHistoryStore";

const emptyRestaurant = {
  restaurantId: null,
  restaurantName: "",
  restaurantLogo: "",
  restaurantLocation: null
};

const recordAction = (action, metadata) =>
  useActionHistoryStore.getState().addHistory(action, metadata);

const sameIds = (left = [], right = []) =>
  left.length === right.length && left.every((id, index) => id === right[index]);

export const useCartStore = create(
  persist(
    (set, get) => ({
      ...emptyRestaurant,
      items: [],
      activeOrderId: null,
      activeOrderIds: [],
      addItem: (item, restaurant) => {
        const current = get();
        if (current.restaurantId && restaurant?.id && current.restaurantId !== restaurant.id) {
          toast.error("Finish this restaurant's cart before adding another one");
          recordAction("cart.add_blocked_different_restaurant", {
            itemId: item.id,
            restaurantId: restaurant?.id,
            currentRestaurantId: current.restaurantId
          });
          return;
        }

        set((state) => {
          const existing = state.items.find((entry) => entry.id === item.id);
          const items = existing
            ? state.items.map((entry) =>
                entry.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry
              )
            : [
                ...state.items,
                {
                  id: item.id,
                  menuItemId: item.menuItemId || item._id || item.id,
                  name: item.name,
                  price: item.price,
                  quantity: item.quantity || 1,
                  isVeg: item.isVeg,
                  image: item.image,
                  allergens: item.allergens || [],
                  category: item.category
                }
              ];

          return {
            restaurantId: restaurant?.id || state.restaurantId,
            restaurantName: restaurant?.name || state.restaurantName,
            restaurantLogo: restaurant?.logo || restaurant?.image || state.restaurantLogo,
            restaurantLocation: restaurant?.location || state.restaurantLocation,
            items
          };
        });
        recordAction("cart.item_added", {
          itemId: item.id,
          itemName: item.name,
          restaurantId: restaurant?.id,
          restaurantName: restaurant?.name
        });
      },
      addItemsFromOrder: (order) => {
        set({
          restaurantId: order.restaurantId,
          restaurantName: order.restaurantName,
          restaurantLogo: order.restaurantLogo,
          restaurantLocation: order.restaurantLocation || null,
          items: order.items.map((item) => ({ ...item, quantity: item.quantity || 1 }))
        });
        recordAction("cart.reorder_loaded", { orderId: order.id, restaurantId: order.restaurantId });
      },
      removeItem: (id) => {
        set((state) => {
          const items = state.items.filter((item) => item.id !== id);
          return items.length ? { items } : { ...emptyRestaurant, items: [], activeOrderId: state.activeOrderId };
        });
        recordAction("cart.item_removed", { itemId: id });
      },
      updateQty: (id, quantity) => {
        set((state) => {
          const items = state.items
            .map((item) => (item.id === id ? { ...item, quantity: Math.max(0, quantity) } : item))
            .filter((item) => item.quantity > 0);
          return items.length ? { items } : { ...emptyRestaurant, items: [], activeOrderId: state.activeOrderId };
        });
        recordAction("cart.quantity_updated", { itemId: id, quantity });
      },
      clearCart: () => {
        set((state) => ({
          ...emptyRestaurant,
          items: [],
          activeOrderId: state.activeOrderId,
          activeOrderIds: state.activeOrderIds || []
        }));
        recordAction("cart.cleared");
      },
      setActiveOrderId: (activeOrderId) =>
        set((state) => {
          const activeOrderIds = [activeOrderId, ...(state.activeOrderIds || []).filter((id) => id !== activeOrderId)];
          recordAction("tracking.order_added", { orderId: activeOrderId });
          return { activeOrderId, activeOrderIds };
        }),
      replaceActiveOrderIds: (orderIds = []) =>
        set((state) => {
          const activeOrderIds = [...new Set(orderIds.filter(Boolean).map(String))];
          if (sameIds(activeOrderIds, state.activeOrderIds || []) && (state.activeOrderId || null) === (activeOrderIds[0] || null)) {
            return {};
          }
          recordAction("tracking.orders_reconciled", { orderIds: activeOrderIds });
          return { activeOrderId: activeOrderIds[0] || null, activeOrderIds };
        }),
      clearActiveOrder: (orderId) =>
        set((state) => {
          const activeOrderIds = orderId
            ? (state.activeOrderIds || []).filter((id) => id !== orderId)
            : [];
          recordAction("tracking.order_cleared", { orderId: orderId || "all" });
          return { activeOrderId: activeOrderIds[0] || null, activeOrderIds };
        })
    }),
    {
      name: "hunger-cart-store"
    }
  )
);

export const selectCartSubtotal = (state) =>
  state.items.reduce((total, item) => total + item.price * item.quantity, 0);

export const selectCartCount = (state) =>
  state.items.reduce((total, item) => total + item.quantity, 0);
