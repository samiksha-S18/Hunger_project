import { createContext, useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

const CartContext = createContext(null);

const emptyCart = { restaurantId: null, restaurantName: "", restaurantLocation: null, items: [] };

const loadCart = () => {
  try {
    return JSON.parse(localStorage.getItem("hunger_cart")) || emptyCart;
  } catch {
    return emptyCart;
  }
};

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadCart);

  useEffect(() => {
    localStorage.setItem("hunger_cart", JSON.stringify(cart));
  }, [cart]);

  const addItem = (item, restaurant) => {
    setCart((current) => {
      if (current.restaurantId && current.restaurantId !== restaurant._id) {
        toast.error("Finish this restaurant's cart before adding another one");
        return current;
      }

      const existing = current.items.find((entry) => entry.menuItemId === item._id);
      const items = existing
        ? current.items.map((entry) =>
            entry.menuItemId === item._id ? { ...entry, quantity: entry.quantity + 1 } : entry
          )
        : [
            ...current.items,
            {
              menuItemId: item._id,
              name: item.name,
              price: item.price,
              quantity: 1,
              isVeg: item.isVeg,
              image: item.image,
              allergens: item.allergens || []
            }
          ];

      toast.success(`${item.name} added`);
      return {
        restaurantId: restaurant._id,
        restaurantName: restaurant.name,
        restaurantLocation: { lat: restaurant.lat, lng: restaurant.lng, address: restaurant.address },
        items
      };
    });
  };

  const setQuantity = (menuItemId, quantity) => {
    setCart((current) => {
      const items = current.items
        .map((item) => (item.menuItemId === menuItemId ? { ...item, quantity } : item))
        .filter((item) => item.quantity > 0);
      return items.length ? { ...current, items } : emptyCart;
    });
  };

  const removeItem = (menuItemId) => setQuantity(menuItemId, 0);
  const clearCart = () => setCart(emptyCart);

  const reorder = (order) => {
    const restaurant = order.restaurantId;
    setCart({
      restaurantId: restaurant?._id || restaurant,
      restaurantName: restaurant?.name || "Restaurant",
      restaurantLocation: restaurant ? { lat: restaurant.lat, lng: restaurant.lng, address: restaurant.address } : null,
      items: order.items.map((item) => ({
        menuItemId: item.menuItemId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        isVeg: item.isVeg,
        image: item.image
      }))
    });
    toast.success("Items added to cart");
  };

  const itemCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const value = useMemo(
    () => ({ cart, addItem, setQuantity, removeItem, clearCart, reorder, itemCount, subtotal }),
    [cart, itemCount, subtotal]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
