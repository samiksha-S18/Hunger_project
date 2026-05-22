import { foodImage, menuImage } from "../utils/constants";

const makeMenuItem = (restaurantId, id, item) => ({
  id: `${restaurantId}-${id}`,
  restaurantId,
  image: menuImage(item.name),
  allergens: [],
  ...item
});

export const restaurants = [
  {
    id: "r1",
    name: "Biryani Borough",
    cuisine: ["Biryani", "North Indian"],
    rating: 4.7,
    deliveryTime: "30-40 mins",
    priceForTwo: 520,
    image: foodImage("hyderabadi biryani"),
    logo: foodImage("biryani bowl"),
    isVeg: false,
    address: "MG Road, Bengaluru",
    location: { lat: 12.9759, lng: 77.6053 },
    menu: [
      makeMenuItem("r1", "m1", {
        name: "Hyderabadi Chicken Biryani",
        price: 329,
        isVeg: false,
        allergens: ["Dairy"],
        category: "Biryani",
        description: "Long-grain rice layered with slow-cooked chicken and saffron."
      }),
      makeMenuItem("r1", "m2", {
        name: "Paneer Dum Biryani",
        price: 279,
        isVeg: true,
        allergens: ["Dairy"],
        category: "Biryani",
        description: "Fragrant dum biryani with paneer cubes, mint, and fried onions."
      }),
      makeMenuItem("r1", "m3", {
        name: "Murgh Malai Kebab",
        price: 299,
        isVeg: false,
        allergens: ["Dairy", "Tree Nuts"],
        category: "North Indian",
        description: "Creamy grilled chicken kebabs finished with cardamom."
      }),
      makeMenuItem("r1", "m4", {
        name: "Gulab Jamun",
        price: 119,
        isVeg: true,
        allergens: ["Dairy", "Gluten"],
        category: "Desserts",
        description: "Warm khoya dumplings in rose-cardamom syrup."
      })
    ]
  },
  {
    id: "r2",
    name: "Punjab Plate Co.",
    cuisine: ["North Indian", "Fast Food"],
    rating: 4.5,
    deliveryTime: "25-35 mins",
    priceForTwo: 460,
    image: foodImage("north indian thali"),
    logo: foodImage("dal makhani"),
    isVeg: false,
    address: "Indiranagar, Bengaluru",
    location: { lat: 12.9784, lng: 77.6408 },
    menu: [
      makeMenuItem("r2", "m1", {
        name: "Dal Makhani",
        price: 239,
        isVeg: true,
        allergens: ["Dairy"],
        category: "North Indian",
        description: "Black lentils simmered overnight with butter and spices."
      }),
      makeMenuItem("r2", "m2", {
        name: "Butter Chicken",
        price: 349,
        isVeg: false,
        allergens: ["Dairy"],
        category: "North Indian",
        description: "Smoky chicken tikka in a silky tomato-butter gravy."
      }),
      makeMenuItem("r2", "m3", {
        name: "Amritsari Kulcha",
        price: 169,
        isVeg: true,
        allergens: ["Gluten", "Dairy"],
        category: "Fast Food",
        description: "Stuffed kulcha served with chole and pickle."
      }),
      makeMenuItem("r2", "m4", {
        name: "Lassi",
        price: 99,
        isVeg: true,
        allergens: ["Dairy"],
        category: "Beverages",
        description: "Chilled sweet yogurt drink with malai."
      })
    ]
  },
  {
    id: "r3",
    name: "Crust Culture",
    cuisine: ["Pizza", "Fast Food"],
    rating: 4.4,
    deliveryTime: "20-30 mins",
    priceForTwo: 680,
    image: foodImage("wood fired pizza"),
    logo: foodImage("pizza slice"),
    isVeg: false,
    address: "Koramangala, Bengaluru",
    location: { lat: 12.9352, lng: 77.6245 },
    menu: [
      makeMenuItem("r3", "m1", {
        name: "Margherita Pizza",
        price: 299,
        isVeg: true,
        allergens: ["Gluten", "Dairy"],
        category: "Pizza",
        description: "Classic mozzarella, tomato, and basil on a thin crust."
      }),
      makeMenuItem("r3", "m2", {
        name: "Pepperoni Pizza",
        price: 429,
        isVeg: false,
        allergens: ["Gluten", "Dairy"],
        category: "Pizza",
        description: "Crispy pepperoni, mozzarella, and herbed tomato sauce."
      }),
      makeMenuItem("r3", "m3", {
        name: "Farmhouse Calzone",
        price: 349,
        isVeg: true,
        allergens: ["Gluten", "Dairy"],
        category: "Fast Food",
        description: "Folded pizza pocket with peppers, olives, corn, and cheese."
      }),
      makeMenuItem("r3", "m4", {
        name: "Tiramisu Cup",
        price: 189,
        isVeg: true,
        allergens: ["Dairy", "Eggs", "Gluten"],
        category: "Desserts",
        description: "Coffee-soaked sponge layered with mascarpone."
      })
    ]
  },
  {
    id: "r4",
    name: "Dragon Wok",
    cuisine: ["Chinese", "Fast Food"],
    rating: 4.3,
    deliveryTime: "30-45 mins",
    priceForTwo: 430,
    image: foodImage("chinese noodles"),
    logo: foodImage("dim sum"),
    isVeg: false,
    address: "HSR Layout, Bengaluru",
    location: { lat: 12.9116, lng: 77.6389 },
    menu: [
      makeMenuItem("r4", "m1", {
        name: "Veg Hakka Noodles",
        price: 219,
        isVeg: true,
        allergens: ["Gluten", "Soy", "Sesame"],
        category: "Chinese",
        description: "Tossed noodles with crunchy vegetables and soy."
      }),
      makeMenuItem("r4", "m2", {
        name: "Chicken Manchurian",
        price: 279,
        isVeg: false,
        allergens: ["Gluten", "Soy"],
        category: "Chinese",
        description: "Crisp chicken bites in a glossy Indo-Chinese sauce."
      }),
      makeMenuItem("r4", "m3", {
        name: "Chilli Paneer",
        price: 259,
        isVeg: true,
        allergens: ["Dairy", "Soy"],
        category: "Chinese",
        description: "Paneer cubes with peppers, onions, and green chilli."
      }),
      makeMenuItem("r4", "m4", {
        name: "Honey Noodles",
        price: 149,
        isVeg: true,
        allergens: ["Gluten", "Sesame"],
        category: "Desserts",
        description: "Crispy noodles finished with honey and sesame."
      })
    ]
  },
  {
    id: "r5",
    name: "Dosa Drift",
    cuisine: ["South Indian", "Beverages"],
    rating: 4.8,
    deliveryTime: "18-28 mins",
    priceForTwo: 280,
    image: foodImage("masala dosa"),
    logo: foodImage("idli sambar"),
    isVeg: true,
    address: "Jayanagar, Bengaluru",
    location: { lat: 12.925, lng: 77.5938 },
    menu: [
      makeMenuItem("r5", "m1", {
        name: "Masala Dosa",
        price: 129,
        isVeg: true,
        allergens: [],
        category: "South Indian",
        description: "Crisp dosa with spiced potato masala, sambar, and chutneys."
      }),
      makeMenuItem("r5", "m2", {
        name: "Ghee Podi Idli",
        price: 139,
        isVeg: true,
        allergens: ["Dairy", "Sesame"],
        category: "South Indian",
        description: "Soft idlis tossed with podi and ghee."
      }),
      makeMenuItem("r5", "m3", {
        name: "Curd Vada",
        price: 119,
        isVeg: true,
        allergens: ["Dairy"],
        category: "South Indian",
        description: "Vadas soaked in seasoned curd with boondi."
      }),
      makeMenuItem("r5", "m4", {
        name: "Filter Coffee",
        price: 69,
        isVeg: true,
        allergens: ["Dairy"],
        category: "Beverages",
        description: "Strong South Indian filter coffee with frothy milk."
      })
    ]
  },
  {
    id: "r6",
    name: "Sweet Street",
    cuisine: ["Desserts", "Beverages"],
    rating: 4.6,
    deliveryTime: "22-32 mins",
    priceForTwo: 350,
    image: foodImage("indian desserts"),
    logo: foodImage("ice cream"),
    isVeg: true,
    address: "Lavelle Road, Bengaluru",
    location: { lat: 12.9719, lng: 77.5983 },
    menu: [
      makeMenuItem("r6", "m1", {
        name: "Chocolate Brownie Sundae",
        price: 199,
        isVeg: true,
        allergens: ["Dairy", "Gluten", "Tree Nuts"],
        category: "Desserts",
        description: "Warm brownie, vanilla scoop, chocolate sauce, and nuts."
      }),
      makeMenuItem("r6", "m2", {
        name: "Mango Cheesecake",
        price: 229,
        isVeg: true,
        allergens: ["Dairy", "Gluten"],
        category: "Desserts",
        description: "Creamy mango cheesecake over a biscuit base."
      }),
      makeMenuItem("r6", "m3", {
        name: "Berry Smoothie",
        price: 189,
        isVeg: true,
        allergens: ["Dairy"],
        category: "Beverages",
        description: "Mixed berries blended with yogurt and honey."
      }),
      makeMenuItem("r6", "m4", {
        name: "Kesar Rasmalai",
        price: 179,
        isVeg: true,
        allergens: ["Dairy", "Tree Nuts"],
        category: "Desserts",
        description: "Soft chenna patties in saffron milk."
      })
    ]
  },
  {
    id: "r7",
    name: "The Burger Yard",
    cuisine: ["Fast Food", "Beverages"],
    rating: 4.2,
    deliveryTime: "25-35 mins",
    priceForTwo: 420,
    image: foodImage("burger fries"),
    logo: foodImage("cheeseburger"),
    isVeg: false,
    address: "Church Street, Bengaluru",
    location: { lat: 12.9757, lng: 77.6044 },
    menu: [
      makeMenuItem("r7", "m1", {
        name: "Classic Veg Burger",
        price: 179,
        isVeg: true,
        allergens: ["Gluten", "Dairy", "Sesame"],
        category: "Fast Food",
        description: "Crispy vegetable patty with cheese and house sauce."
      }),
      makeMenuItem("r7", "m2", {
        name: "Smoky Chicken Burger",
        price: 239,
        isVeg: false,
        allergens: ["Gluten", "Dairy", "Eggs", "Sesame"],
        category: "Fast Food",
        description: "Grilled chicken patty, smoked mayo, lettuce, and onions."
      }),
      makeMenuItem("r7", "m3", {
        name: "Masala Fries",
        price: 129,
        isVeg: true,
        allergens: [],
        category: "Fast Food",
        description: "Crispy fries tossed in a tangy spice mix."
      }),
      makeMenuItem("r7", "m4", {
        name: "Cold Coffee",
        price: 149,
        isVeg: true,
        allergens: ["Dairy"],
        category: "Beverages",
        description: "Chilled coffee blended with milk and vanilla."
      })
    ]
  },
  {
    id: "r8",
    name: "Green Bowl Kitchen",
    cuisine: ["Healthy", "Beverages"],
    rating: 4.7,
    deliveryTime: "20-30 mins",
    priceForTwo: 560,
    image: foodImage("healthy salad bowl"),
    logo: foodImage("avocado salad"),
    isVeg: true,
    address: "Whitefield, Bengaluru",
    location: { lat: 12.9698, lng: 77.7499 },
    menu: [
      makeMenuItem("r8", "m1", {
        name: "Quinoa Buddha Bowl",
        price: 329,
        isVeg: true,
        allergens: ["Sesame"],
        category: "Healthy",
        description: "Quinoa, roasted vegetables, chickpeas, and tahini dressing."
      }),
      makeMenuItem("r8", "m2", {
        name: "Paneer Protein Salad",
        price: 299,
        isVeg: true,
        allergens: ["Dairy"],
        category: "Healthy",
        description: "Grilled paneer, greens, seeds, and lemon dressing."
      }),
      makeMenuItem("r8", "m3", {
        name: "Peanut Energy Smoothie",
        price: 219,
        isVeg: true,
        allergens: ["Peanuts", "Dairy"],
        category: "Beverages",
        description: "Banana, peanut butter, oats, and milk."
      }),
      makeMenuItem("r8", "m4", {
        name: "Millet Upma",
        price: 189,
        isVeg: true,
        allergens: ["Tree Nuts"],
        category: "South Indian",
        description: "Pearl millet upma with vegetables and cashew."
      })
    ]
  },
  {
    id: "r9",
    name: "Coastal Curry House",
    cuisine: ["South Indian", "North Indian"],
    rating: 4.4,
    deliveryTime: "35-45 mins",
    priceForTwo: 620,
    image: foodImage("fish curry rice"),
    logo: foodImage("coastal curry"),
    isVeg: false,
    address: "Malleshwaram, Bengaluru",
    location: { lat: 13.0031, lng: 77.5643 },
    menu: [
      makeMenuItem("r9", "m1", {
        name: "Kerala Fish Curry",
        price: 379,
        isVeg: false,
        allergens: ["Shellfish"],
        category: "South Indian",
        description: "Tangy coconut fish curry served with steamed rice."
      }),
      makeMenuItem("r9", "m2", {
        name: "Appam with Stew",
        price: 229,
        isVeg: true,
        allergens: ["Dairy"],
        category: "South Indian",
        description: "Soft appams with vegetable coconut stew."
      }),
      makeMenuItem("r9", "m3", {
        name: "Prawn Pepper Fry",
        price: 429,
        isVeg: false,
        allergens: ["Shellfish"],
        category: "Fast Food",
        description: "Peppery coastal prawns with curry leaves."
      }),
      makeMenuItem("r9", "m4", {
        name: "Tender Coconut Payasam",
        price: 169,
        isVeg: true,
        allergens: ["Dairy", "Tree Nuts"],
        category: "Desserts",
        description: "Coconut milk dessert with tender coconut and nuts."
      })
    ]
  },
  {
    id: "r10",
    name: "Tandoor Tales",
    cuisine: ["North Indian", "Biryani"],
    rating: 4.5,
    deliveryTime: "28-38 mins",
    priceForTwo: 590,
    image: foodImage("tandoori platter"),
    logo: foodImage("tandoori chicken"),
    isVeg: false,
    address: "Rajajinagar, Bengaluru",
    location: { lat: 12.9915, lng: 77.5552 },
    menu: [
      makeMenuItem("r10", "m1", {
        name: "Tandoori Chicken Half",
        price: 329,
        isVeg: false,
        allergens: ["Dairy"],
        category: "North Indian",
        description: "Char-grilled chicken marinated with yogurt and spices."
      }),
      makeMenuItem("r10", "m2", {
        name: "Paneer Tikka",
        price: 279,
        isVeg: true,
        allergens: ["Dairy"],
        category: "North Indian",
        description: "Smoky paneer tikka with peppers and mint chutney."
      }),
      makeMenuItem("r10", "m3", {
        name: "Veg Seekh Biryani",
        price: 259,
        isVeg: true,
        allergens: ["Dairy"],
        category: "Biryani",
        description: "Spiced rice with vegetarian seekh and herbs."
      }),
      makeMenuItem("r10", "m4", {
        name: "Phirni",
        price: 129,
        isVeg: true,
        allergens: ["Dairy", "Tree Nuts"],
        category: "Desserts",
        description: "Ground rice pudding with saffron and pistachio."
      })
    ]
  },
  {
    id: "r11",
    name: "Noodle Republic",
    cuisine: ["Chinese", "Healthy"],
    rating: 4.1,
    deliveryTime: "24-34 mins",
    priceForTwo: 390,
    image: foodImage("ramen noodles"),
    logo: foodImage("wok noodles"),
    isVeg: false,
    address: "Electronic City, Bengaluru",
    location: { lat: 12.8452, lng: 77.6602 },
    menu: [
      makeMenuItem("r11", "m1", {
        name: "Veg Ramen Bowl",
        price: 269,
        isVeg: true,
        allergens: ["Gluten", "Soy", "Sesame"],
        category: "Chinese",
        description: "Noodles in mushroom broth with corn, greens, and tofu."
      }),
      makeMenuItem("r11", "m2", {
        name: "Chicken Schezwan Rice",
        price: 249,
        isVeg: false,
        allergens: ["Soy", "Eggs"],
        category: "Chinese",
        description: "Wok-tossed rice with chicken, egg, and Schezwan sauce."
      }),
      makeMenuItem("r11", "m3", {
        name: "Tofu Lettuce Cups",
        price: 229,
        isVeg: true,
        allergens: ["Soy", "Sesame"],
        category: "Healthy",
        description: "Crisp lettuce filled with spiced tofu and peanuts."
      }),
      makeMenuItem("r11", "m4", {
        name: "Thai Iced Tea",
        price: 139,
        isVeg: true,
        allergens: ["Dairy"],
        category: "Beverages",
        description: "Sweet tea over ice with condensed milk."
      })
    ]
  },
  {
    id: "r12",
    name: "Bombay Bites",
    cuisine: ["Fast Food", "North Indian"],
    rating: 4.3,
    deliveryTime: "19-29 mins",
    priceForTwo: 260,
    image: foodImage("vada pav pav bhaji"),
    logo: foodImage("street food"),
    isVeg: false,
    address: "Basavanagudi, Bengaluru",
    location: { lat: 12.9436, lng: 77.5738 },
    menu: [
      makeMenuItem("r12", "m1", {
        name: "Vada Pav",
        price: 79,
        isVeg: true,
        allergens: ["Gluten", "Peanuts"],
        category: "Fast Food",
        description: "Mumbai-style potato vada in pav with garlic chutney."
      }),
      makeMenuItem("r12", "m2", {
        name: "Pav Bhaji",
        price: 169,
        isVeg: true,
        allergens: ["Gluten", "Dairy"],
        category: "Fast Food",
        description: "Buttery vegetable mash with toasted pav."
      }),
      makeMenuItem("r12", "m3", {
        name: "Chicken Kheema Pav",
        price: 219,
        isVeg: false,
        allergens: ["Gluten", "Dairy"],
        category: "North Indian",
        description: "Spiced minced chicken with soft pav."
      }),
      makeMenuItem("r12", "m4", {
        name: "Masala Chaas",
        price: 69,
        isVeg: true,
        allergens: ["Dairy"],
        category: "Beverages",
        description: "Salted buttermilk with cumin and coriander."
      })
    ]
  }
];

export const categories = [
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

export const findRestaurant = (id) => restaurants.find((restaurant) => restaurant.id === id);

export const findMenuItem = (itemId) =>
  restaurants.flatMap((restaurant) => restaurant.menu).find((item) => item.id === itemId);
