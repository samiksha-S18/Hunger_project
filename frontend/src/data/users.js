export const mockUser = {
  profile: {
    id: "u1",
    fullName: "Samiksha Sharma",
    gender: "Female",
    phone: "9876543210",
    email: "samiksha@example.com",
    dateOfBirth: "2002-08-14",
    joinedDate: "2024-11-18",
    avatar:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80"
  },
  addresses: [
    {
      id: "addr1",
      label: "Home",
      house: "42",
      street: "Lavender Apartments, MG Road",
      city: "Bengaluru",
      pincode: "560001",
      isDefault: true,
      lat: 12.9716,
      lng: 77.5946,
      fullAddress: "42, Lavender Apartments, MG Road, Bengaluru - 560001"
    },
    {
      id: "addr2",
      label: "Work",
      house: "7B",
      street: "Manyata Tech Park",
      city: "Bengaluru",
      pincode: "560045",
      isDefault: false,
      lat: 13.0507,
      lng: 77.6216,
      fullAddress: "7B, Manyata Tech Park, Bengaluru - 560045"
    },
    {
      id: "addr3",
      label: "Other",
      house: "18",
      street: "Jayanagar 4th Block",
      city: "Bengaluru",
      pincode: "560011",
      isDefault: false,
      lat: 12.925,
      lng: 77.5938,
      fullAddress: "18, Jayanagar 4th Block, Bengaluru - 560011"
    }
  ],
  allergies: ["Peanuts", "Dairy"],
  preferences: {
    vegMode: false,
    notifications: {
      orderUpdates: true,
      promotionalOffers: false,
      newRestaurants: true,
      reviewReminders: false,
      reservationReminders: true
    }
  },
  bankDetails: {
    upiIds: ["samiksha@upi", "hungerfan@oksbi"],
    cards: [
      { id: "card1", brand: "Visa", last4: "4242", expiry: "09/28" },
      { id: "card2", brand: "Mastercard", last4: "7788", expiry: "12/27" }
    ]
  }
};

export const pastOrders = [
  {
    id: "ord-24051",
    restaurantId: "r5",
    restaurantName: "Dosa Drift",
    restaurantLogo: "https://source.unsplash.com/120x120/?idli,dosa",
    items: [
      { id: "r5-m1", name: "Masala Dosa", price: 129, quantity: 2, isVeg: true, allergens: [] },
      { id: "r5-m4", name: "Filter Coffee", price: 69, quantity: 2, isVeg: true, allergens: ["Dairy"] }
    ],
    totalAmount: 416,
    createdAt: "2026-05-02T14:15:00+05:30",
    status: "Delivered"
  },
  {
    id: "ord-24037",
    restaurantId: "r3",
    restaurantName: "Crust Culture",
    restaurantLogo: "https://source.unsplash.com/120x120/?pizza",
    items: [
      { id: "r3-m1", name: "Margherita Pizza", price: 299, quantity: 1, isVeg: true, allergens: ["Gluten", "Dairy"] },
      { id: "r3-m4", name: "Tiramisu Cup", price: 189, quantity: 1, isVeg: true, allergens: ["Dairy", "Eggs", "Gluten"] }
    ],
    totalAmount: 542,
    createdAt: "2026-04-21T20:10:00+05:30",
    status: "Cancelled"
  }
];

export const pastReservations = [
  {
    id: "res-9081",
    restaurantId: "r10",
    restaurantName: "Tandoor Tales",
    date: "2026-04-28",
    time: "20:00",
    guests: 4,
    status: "Completed"
  }
];
