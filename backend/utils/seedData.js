require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Restaurant = require("../models/Restaurant");
const MenuItem = require("../models/MenuItem");
const Review = require("../models/Review");
const Order = require("../models/Order");
const SupportTicket = require("../models/SupportTicket");
const Reservation = require("../models/Reservation");

const image = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1100&q=80`;

const seedData = async () => {
  const password = await bcrypt.hash("password123", 10);

  const customer = await User.findOneAndUpdate(
    { email: "customer@hunger.dev" },
    {
      name: "Aarav Mehta",
      email: "customer@hunger.dev",
      phone: "9876543210",
      password,
      role: "user",
      profilePic: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=300&q=80",
      addresses: [
        {
          label: "Home",
          fullAddress: "Connaught Place, New Delhi",
          lat: 28.6315,
          lng: 77.2167
        }
      ],
      allergies: ["peanuts", "dairy"],
      allergyEnabled: true,
      notifications: true,
      vegMode: false
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const owner = await User.findOneAndUpdate(
    { email: "owner@hunger.dev" },
    {
      name: "Riya Kapoor",
      email: "owner@hunger.dev",
      phone: "9123456780",
      password,
      role: "restaurant_admin",
      profilePic: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80"
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const demoOwner = await User.findOneAndUpdate(
    { email: "demo.restaurant@hunger.dev" },
    {
      name: "Kabir Demo",
      email: "demo.restaurant@hunger.dev",
      phone: "9134567890",
      password,
      role: "restaurant_admin",
      profilePic: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80"
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await User.findOneAndUpdate(
    { email: "super@hunger.dev" },
    {
      name: "Hunger Admin",
      email: "super@hunger.dev",
      phone: "9000000000",
      password,
      role: "super_admin",
      profilePic: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=300&q=80"
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const restaurantPayloads = [
    {
      key: "purple-plate",
      name: "Purple Plate Kitchen",
      description: "North Indian comfort plates, tandoor favorites, and fast bowls.",
      cuisineTypes: ["North Indian", "Biryani", "Fast Food"],
      address: "Janpath, New Delhi",
      lat: 28.6258,
      lng: 77.2196,
      phone: "011-40004000",
      email: "hello@purpleplate.dev",
      logo: image("1546069901-ba9599a7e63c"),
      bannerImage: image("1504674900247-0877df9cc836"),
      ownerId: owner._id,
      isApproved: true,
      isOpen: true,
      rating: 4.6,
      totalRatings: 235,
      openingHours: { open: "09:00", close: "23:30" },
      categories: ["Recommended", "Biryani", "Combos", "Desserts"]
    },
    {
      key: "dosa-street",
      name: "Dosa Street",
      description: "Crisp dosas, idli, filter coffee, and homestyle South Indian meals.",
      cuisineTypes: ["South Indian", "Healthy"],
      address: "Karol Bagh, New Delhi",
      lat: 28.6515,
      lng: 77.1907,
      phone: "011-41001000",
      email: "orders@dosastreet.dev",
      logo: image("1630383249896-424e482df921"),
      bannerImage: image("1668236543090-82eba5ee5976"),
      ownerId: owner._id,
      isApproved: true,
      isOpen: true,
      rating: 4.4,
      totalRatings: 188,
      openingHours: { open: "07:30", close: "22:00" },
      categories: ["Recommended", "Dosa", "Breakfast", "Beverages"]
    },
    {
      key: "slice-house",
      name: "Slice House",
      description: "Hand-tossed pizzas, loaded sides, and quick party meals.",
      cuisineTypes: ["Pizza", "Italian", "Fast Food"],
      address: "Lajpat Nagar, New Delhi",
      lat: 28.5677,
      lng: 77.2433,
      phone: "011-42222222",
      email: "care@slicehouse.dev",
      logo: image("1513104890138-7c749659a591"),
      bannerImage: image("1513104890138-7c749659a591"),
      ownerId: owner._id,
      isApproved: true,
      isOpen: true,
      rating: 4.2,
      totalRatings: 142,
      openingHours: { open: "11:00", close: "00:30" },
      categories: ["Recommended", "Pizza", "Sides", "Beverages"]
    },
    {
      key: "demo-spice-studio",
      name: "Demo Spice Studio",
      description: "A demo restaurant admin account for testing orders, reservations, reviews, and support.",
      cuisineTypes: ["North Indian", "Chinese", "Fast Food"],
      address: "Cyber Hub, Gurugram",
      lat: 28.495,
      lng: 77.088,
      phone: "011-43333333",
      email: "kitchen@demospice.dev",
      logo: image("1567188040759-fb8a883dc6d8"),
      bannerImage: image("1543352634-a1c51d9f1fa7"),
      ownerId: demoOwner._id,
      isApproved: true,
      isOpen: true,
      rating: 4.7,
      totalRatings: 96,
      openingHours: { open: "10:00", close: "23:45" },
      categories: ["Recommended", "North Indian", "Chinese", "Snacks"]
    }
  ];

  const restaurants = [];
  for (const payload of restaurantPayloads) {
    const restaurant = await Restaurant.findOneAndUpdate(
      { email: payload.email },
      payload,
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    restaurants.push(restaurant);
  }

  const menuPayloads = [
    {
      restaurant: restaurants[0],
      items: [
        ["Paneer Tikka Bowl", "Smoky paneer, mint chutney, onion lachha, and jeera rice.", 229, "Recommended", true, ["dairy"], image("1567188040759-fb8a883dc6d8")],
        ["Royal Veg Biryani", "Layered basmati rice with vegetables, saffron, and raita.", 249, "Biryani", true, ["dairy"], image("1596797038530-2c107229654b")],
        ["Butter Chicken Meal", "Creamy butter chicken with naan and salad.", 319, "Combos", false, ["dairy"], image("1603894584373-5ac82b2ae398")],
        ["Gulab Jamun", "Warm syrupy classic dessert.", 89, "Desserts", true, ["dairy", "gluten"], image("1605196560547-b2f7281e20b9")]
      ]
    },
    {
      restaurant: restaurants[1],
      items: [
        ["Masala Dosa", "Golden dosa with potato masala and three chutneys.", 149, "Dosa", true, [], image("1668236543090-82eba5ee5976")],
        ["Ghee Podi Idli", "Soft idlis tossed in podi and ghee.", 129, "Breakfast", true, ["dairy"], image("1589301760014-d929f3979dbc")],
        ["Mini Tiffin", "Idli, vada, pongal, kesari, and filter coffee.", 199, "Recommended", true, ["dairy"], image("1630409346824-4f0e7b080087")],
        ["Filter Coffee", "Strong South Indian coffee served hot.", 69, "Beverages", true, ["dairy"], image("1509042239860-f550ce710b93")]
      ]
    },
    {
      restaurant: restaurants[2],
      items: [
        ["Margherita Pizza", "Classic tomato, basil, and mozzarella.", 239, "Pizza", true, ["dairy", "gluten"], image("1574071318508-1cdbab80d002")],
        ["Farmhouse Pizza", "Capsicum, onion, tomato, olives, and corn.", 329, "Pizza", true, ["dairy", "gluten"], image("1593560708920-61dd98c46a4e")],
        ["Pepperoni Pizza", "Crisp pepperoni with mozzarella and oregano.", 379, "Pizza", false, ["dairy", "gluten"], image("1628840042765-356cda07504e")],
        ["Cheesy Garlic Bread", "Toasted bread with garlic butter and cheese.", 149, "Sides", true, ["dairy", "gluten"], image("1619531040576-f9416740661f")]
      ]
    },
    {
      restaurant: restaurants[3],
      items: [
        ["Demo Paneer Lababdar", "Paneer cubes in a rich tomato-cashew gravy.", 289, "North Indian", true, ["dairy", "tree nuts"], image("1567188040759-fb8a883dc6d8")],
        ["Dragon Chilli Noodles", "Wok-tossed noodles with chilli oil and crunchy vegetables.", 219, "Chinese", true, ["gluten", "soy", "sesame"], image("1555126634-323283e090fa")],
        ["Smoky Tandoori Momos", "Charred momos with creamy tandoori dip.", 199, "Snacks", true, ["dairy", "gluten"], image("1563245372-f21724e3856d")],
        ["Demo Chicken Roll", "Spiced chicken, onions, and chutney wrapped in a flaky paratha.", 239, "Fast Food", false, ["gluten", "dairy"], image("1601050690597-df0568f70950")]
      ]
    }
  ];

  for (const group of menuPayloads) {
    for (const [name, description, price, category, isVeg, allergens, itemImage] of group.items) {
      await MenuItem.findOneAndUpdate(
        { restaurantId: group.restaurant._id, name },
        {
          restaurantId: group.restaurant._id,
          name,
          description,
          price,
          category,
          isVeg,
          isAvailable: true,
          allergens,
          image: itemImage
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }
  }

  const firstItems = await MenuItem.find({ restaurantId: restaurants[0]._id }).limit(2);
  const order = await Order.findOneAndUpdate(
    { userId: customer._id, restaurantId: restaurants[0]._id, specialInstructions: "Seed order" },
    {
      userId: customer._id,
      restaurantId: restaurants[0]._id,
      items: firstItems.map((item) => ({
        menuItemId: item._id,
        name: item.name,
        price: item.price,
        quantity: 1,
        isVeg: item.isVeg,
        image: item.image
      })),
      totalAmount: firstItems.reduce((sum, item) => sum + item.price, 0) + 39,
      deliveryAddress: customer.addresses[0],
      paymentMethod: "upi",
      paymentStatus: "paid",
      orderStatus: "delivered",
      statusHistory: [
        { status: "placed", updatedAt: new Date(Date.now() - 3600 * 1000) },
        { status: "accepted", updatedAt: new Date(Date.now() - 3200 * 1000) },
        { status: "preparing", updatedAt: new Date(Date.now() - 2700 * 1000) },
        { status: "out_for_delivery", updatedAt: new Date(Date.now() - 1500 * 1000) },
        { status: "delivered", updatedAt: new Date(Date.now() - 500 * 1000) }
      ],
      specialInstructions: "Seed order"
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await Review.findOneAndUpdate(
    { userId: customer._id, restaurantId: restaurants[0]._id, orderId: order._id },
    {
      userId: customer._id,
      restaurantId: restaurants[0]._id,
      orderId: order._id,
      foodRating: 5,
      serviceRating: 4,
      reviewText: "The paneer bowl arrived hot and the packaging was neat.",
      images: [image("1565299624946-b28f40a0ae38")],
      isVisible: true
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await SupportTicket.findOneAndUpdate(
    { userId: customer._id, subject: "Need invoice copy" },
    {
      userId: customer._id,
      restaurantId: restaurants[0]._id,
      subject: "Need invoice copy",
      message: "Please share the invoice for my last order.",
      messages: [{ sender: "user", message: "Please share the invoice for my last order.", createdAt: new Date() }],
      status: "open"
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await Reservation.findOneAndUpdate(
    { userId: customer._id, restaurantId: restaurants[1]._id, date: "2026-05-24" },
    {
      userId: customer._id,
      restaurantId: restaurants[1]._id,
      date: "2026-05-24",
      time: "19:30",
      numberOfGuests: 3,
      specialRequest: "Window table preferred",
      status: "pending",
      messages: [{ sender: "user", message: "Window table preferred, please confirm.", createdAt: new Date() }]
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const demoItems = await MenuItem.find({ restaurantId: restaurants[3]._id }).limit(2);
  await Order.findOneAndUpdate(
    { userId: customer._id, restaurantId: restaurants[3]._id, specialInstructions: "No onion, mild spice" },
    {
      userId: customer._id,
      restaurantId: restaurants[3]._id,
      items: demoItems.map((item) => ({
        menuItemId: item._id,
        name: item.name,
        price: item.price,
        quantity: 1,
        isVeg: item.isVeg,
        image: item.image
      })),
      totalAmount: demoItems.reduce((sum, item) => sum + item.price, 0) + 39,
      deliveryAddress: customer.addresses[0],
      paymentMethod: "upi",
      paymentStatus: "paid",
      orderStatus: "placed",
      statusHistory: [{ status: "placed", updatedAt: new Date() }],
      customerAllergies: customer.allergies,
      specialInstructions: "No onion, mild spice"
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  await Reservation.findOneAndUpdate(
    { userId: customer._id, restaurantId: restaurants[3]._id, date: "2026-05-25" },
    {
      userId: customer._id,
      restaurantId: restaurants[3]._id,
      date: "2026-05-25",
      time: "20:15",
      numberOfGuests: 2,
      specialRequest: "Birthday dessert arrangement if possible",
      status: "pending",
      messages: [{ sender: "user", message: "Can we get a quiet corner table?", createdAt: new Date() }]
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return {
    users: await User.countDocuments(),
    restaurants: await Restaurant.countDocuments(),
    menuItems: await MenuItem.countDocuments()
  };
};

if (require.main === module) {
  mongoose
    .connect(process.env.MONGO_URI || "mongodb://localhost:27017/hungerapp")
    .then(async () => {
      const result = await seedData();
      console.log("Seed complete", result);
      await mongoose.disconnect();
    })
    .catch((error) => {
      console.error("Seed failed", error);
      process.exit(1);
    });
}

module.exports = seedData;
