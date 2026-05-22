const normalizeKey = (value = "") =>
  value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const photo = (id, width = 900) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

const photoMap = {
  "all": "1504674900247-0877df9cc836",
  "amritsari kulcha": "1601050690597-df0568f70950",
  "appam with stew": "1630383249896-424e482df921",
  "avocado salad": "1512621776951-a57141f2eefd",
  "berry smoothie": "1553530666-ba11a7da3888",
  "beverages": "1544145945-f90425340c7e",
  "biryani": "1596797038530-2c107229654b",
  "biryani bowl": "1596797038530-2c107229654b",
  "burger fries": "1550547660-d9450f859349",
  "butter chicken": "1603894584373-5ac82b2ae398",
  "cheeseburger": "1550547660-d9450f859349",
  "chicken kheema pav": "1601050690597-df0568f70950",
  "chicken manchurian": "1563245372-f21724e3856d",
  "chicken schezwan rice": "1603133872878-684f208fb84b",
  "chilli paneer": "1567188040759-fb8a883dc6d8",
  "chinese": "1563245372-f21724e3856d",
  "chinese noodles": "1555126634-323283e090fa",
  "chocolate brownie sundae": "1563805042-7684c019e1cb",
  "classic veg burger": "1550547660-d9450f859349",
  "coastal curry": "1603894584373-5ac82b2ae398",
  "cold coffee": "1461023058943-07fcbe16d735",
  "curd vada": "1630383249896-424e482df921",
  "dal makhani": "1567188040759-fb8a883dc6d8",
  "desserts": "1551024506-0bccd828d307",
  "dim sum": "1563245372-f21724e3856d",
  "fast food": "1550547660-d9450f859349",
  "filter coffee": "1509042239860-f550ce710b93",
  "fish curry rice": "1603894584373-5ac82b2ae398",
  "gulab jamun": "1605196560547-b2f7281e20b9",
  "ghee podi idli": "1589301760014-d929f3979dbc",
  "healthy": "1512621776951-a57141f2eefd",
  "healthy salad bowl": "1512621776951-a57141f2eefd",
  "honey noodles": "1555126634-323283e090fa",
  "hyderabadi biryani": "1596797038530-2c107229654b",
  "hyderabadi chicken biryani": "1596797038530-2c107229654b",
  "ice cream": "1567206563064-6f60f40a2b57",
  "idli sambar": "1589301760014-d929f3979dbc",
  "indian desserts": "1551024506-0bccd828d307",
  "indian food platter": "1504674900247-0877df9cc836",
  "kerala fish curry": "1603894584373-5ac82b2ae398",
  "kesar rasmalai": "1551024506-0bccd828d307",
  "lassi": "1544145945-f90425340c7e",
  "mango cheesecake": "1533134242443-d4fd215305ad",
  "margherita pizza": "1574071318508-1cdbab80d002",
  "masala chaas": "1544145945-f90425340c7e",
  "masala dosa": "1668236543090-82eba5ee5976",
  "masala fries": "1576107232684-1279f390859f",
  "millet upma": "1630409346824-4f0e7b080087",
  "murgh malai kebab": "1544025162-d76694265947",
  "north indian": "1603894584373-5ac82b2ae398",
  "north indian thali": "1546833999-b9f581a1996d",
  "paneer dum biryani": "1596797038530-2c107229654b",
  "paneer protein salad": "1512621776951-a57141f2eefd",
  "paneer tikka": "1567188040759-fb8a883dc6d8",
  "pav bhaji": "1601050690597-df0568f70950",
  "peanut energy smoothie": "1553530666-ba11a7da3888",
  "pepperoni pizza": "1628840042765-356cda07504e",
  "phirni": "1551024506-0bccd828d307",
  "pizza": "1513104890138-7c749659a591",
  "pizza slice": "1513104890138-7c749659a591",
  "prawn pepper fry": "1563245372-f21724e3856d",
  "quinoa buddha bowl": "1512621776951-a57141f2eefd",
  "ramen noodles": "1555126634-323283e090fa",
  "smoky chicken burger": "1550547660-d9450f859349",
  "south indian": "1668236543090-82eba5ee5976",
  "street food": "1601050690597-df0568f70950",
  "tandoori chicken": "1544025162-d76694265947",
  "tandoori chicken half": "1544025162-d76694265947",
  "tandoori platter": "1544025162-d76694265947",
  "tender coconut payasam": "1551024506-0bccd828d307",
  "thai iced tea": "1544145945-f90425340c7e",
  "tiramisu cup": "1578985545062-69928b1d9587",
  "tofu lettuce cups": "1512621776951-a57141f2eefd",
  "vada pav": "1601050690597-df0568f70950",
  "veg hakka noodles": "1555126634-323283e090fa",
  "veg ramen bowl": "1555126634-323283e090fa",
  "veg seekh biryani": "1596797038530-2c107229654b",
  "wood fired pizza": "1513104890138-7c749659a591",
  "wok noodles": "1555126634-323283e090fa"
};

const imageFor = (query, width) => {
  const id = photoMap[normalizeKey(query)] || photoMap.all;
  return photo(id, width);
};

export const foodImage = (query) => imageFor(query, 900);
export const menuImage = (query) => imageFor(query, 520);
export const logoImage = (query) => imageFor(query, 300);
export const categoryImage = (category) => imageFor(category, 160);

export const fallbackFood = photo(photoMap.all, 900);

export const cuisines = [
  "All",
  "Biryani",
  "North Indian",
  "Pizza",
  "Chinese",
  "South Indian",
  "Desserts",
  "Beverages",
  "Fast Food",
  "Healthy"
];

export const allergens = ["Peanuts", "Gluten", "Dairy", "Shellfish", "Eggs", "Soy", "Tree Nuts", "Sesame"];

export const orderSteps = [
  ["Confirmed", "Order Confirmed", "✅"],
  ["Preparing", "Being Prepared", "🍳"],
  ["Out for Delivery", "Out for Delivery", "🛵"],
  ["Delivered", "Delivered", "🎉"]
];

export const roleHome = {
  user: "/",
  restaurant_admin: "/restaurant/dashboard",
  super_admin: "/superadmin/dashboard"
};
