import { foodImage, logoImage, menuImage } from "./constants";

export const mapMenuItem = (item) => ({
  id: item._id || item.id,
  menuItemId: item._id || item.menuItemId || item.id,
  restaurantId: item.restaurantId,
  name: item.name,
  description: item.description || "",
  price: Number(item.price || 0),
  category: item.category || "Recommended",
  isVeg: item.isVeg !== false,
  isAvailable: item.isAvailable !== false,
  allergens: item.allergens || [],
  image: item.image || menuImage(item.name || "food")
});

export const mapRestaurant = (restaurant, menu = []) => {
  const cuisines = restaurant.cuisineTypes || restaurant.cuisine || [];
  const mappedMenu = menu.map(mapMenuItem);
  const averagePrice = mappedMenu.length
    ? Math.round(mappedMenu.reduce((sum, item) => sum + item.price, 0) / mappedMenu.length)
    : 220;

  return {
    id: restaurant._id || restaurant.id,
    _id: restaurant._id || restaurant.id,
    name: restaurant.name,
    description: restaurant.description || "",
    cuisine: cuisines,
    cuisineTypes: cuisines,
    rating: Number(restaurant.rating || 4.2),
    deliveryTime: restaurant.deliveryTime || "25-35 mins",
    priceForTwo: restaurant.priceForTwo || averagePrice * 2,
    image: restaurant.bannerImage || restaurant.image || foodImage(restaurant.name || "restaurant"),
    bannerImage: restaurant.bannerImage || restaurant.image,
    logo: restaurant.logo || logoImage(restaurant.name || "restaurant"),
    isVeg: mappedMenu.length ? mappedMenu.every((item) => item.isVeg) : Boolean(restaurant.isVeg),
    address: restaurant.address || "",
    phone: restaurant.phone || "",
    email: restaurant.email || "",
    location: {
      lat: Number(restaurant.lat || restaurant.location?.lat || 28.6139),
      lng: Number(restaurant.lng || restaurant.location?.lng || 77.209)
    },
    menu: mappedMenu,
    isOpen: restaurant.isOpen !== false,
    isApproved: restaurant.isApproved !== false,
    categories: restaurant.categories || ["Recommended", ...cuisines]
  };
};

export const orderStatusToLabel = (status = "") =>
  ({
    placed: "Placed",
    accepted: "Accepted",
    preparing: "Preparing",
    out_for_delivery: "Out for Delivery",
    delivered: "Delivered",
    cancelled: "Cancelled"
  })[status] || status;

export const orderStatusToStep = (status = "") =>
  ({
    placed: 0,
    accepted: 0,
    preparing: 1,
    out_for_delivery: 2,
    delivered: 3,
    cancelled: -1
  })[status] ?? 0;

export const mapOrder = (order) => {
  const restaurant = order.restaurantId || {};
  return {
    id: order._id || order.id,
    _id: order._id || order.id,
    restaurantId: restaurant._id || order.restaurantId,
    restaurantName: restaurant.name || order.restaurantName || "Restaurant",
    restaurantLogo: restaurant.logo || order.restaurantLogo,
    restaurantLocation: restaurant.lat
      ? { lat: restaurant.lat, lng: restaurant.lng }
      : order.restaurantLocation || null,
    items: order.items || [],
    deliveryAddress: order.deliveryAddress,
    totalAmount: order.totalAmount,
    createdAt: order.createdAt,
    status: orderStatusToLabel(order.orderStatus || order.status),
    orderStatus: order.orderStatus,
    trackingStep: orderStatusToStep(order.orderStatus || order.status),
    estimatedMinutes: order.estimatedMinutes || 40,
    specialInstructions: order.specialInstructions || "",
    customerAllergies: order.customerAllergies || order.userId?.allergies || []
  };
};
