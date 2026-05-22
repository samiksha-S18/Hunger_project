require("dotenv").config();

const http = require("http");
const path = require("path");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const { Server } = require("socket.io");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const restaurantRoutes = require("./routes/restaurantRoutes");
const menuRoutes = require("./routes/menuRoutes");
const orderRoutes = require("./routes/orderRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const reservationRoutes = require("./routes/reservationRoutes");
const supportRoutes = require("./routes/supportRoutes");
const actionHistoryRoutes = require("./routes/actionHistoryRoutes");
const adminRestaurantRoutes = require("./routes/adminRestaurantRoutes");
const superAdminRoutes = require("./routes/superAdminRoutes");
const errorHandler = require("./middleware/errorHandler");
const seedData = require("./utils/seedData");

const app = express();
const server = http.createServer(app);
const clientUrls = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((url) => url.trim())
  .filter(Boolean);

const isAllowedOrigin = (origin) => {
  if (!origin) return true;
  if (clientUrls.includes(origin)) return true;

  try {
    const { hostname, port, protocol } = new URL(origin);
    const isDevPort = ["5173", "5174", "4173"].includes(port);
    const isLocalHost = ["localhost", "127.0.0.1"].includes(hostname);
    const isPrivateNetwork =
      hostname.startsWith("10.") ||
      hostname.startsWith("192.168.") ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname);

    return ["http:", "https:"].includes(protocol) && isDevPort && (isLocalHost || isPrivateNetwork);
  } catch (error) {
    return false;
  }
};

const corsOptions = {
  origin: (origin, callback) => callback(null, isAllowedOrigin(origin)),
  credentials: true
};

const io = new Server(server, {
  cors: {
    origin: (origin, callback) => callback(null, isAllowedOrigin(origin)),
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true
  }
});

app.set("io", io);

app.use(cors(corsOptions));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/", (req, res) => res.json({ name: "Hunger API", status: "running" }));
app.get("/api/health", (req, res) =>
  res.json({
    status: "ok",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
  })
);

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/support", supportRoutes);
app.use("/api/activity", actionHistoryRoutes);
app.use("/api/admin/restaurant", adminRestaurantRoutes);
app.use("/api/superadmin", superAdminRoutes);

app.use((req, res) => res.status(404).json({ message: "Route not found" }));
app.use(errorHandler);

io.on("connection", (socket) => {
  socket.on("joinOrder", (orderId) => socket.join(`order:${orderId}`));
  socket.on("joinUser", (userId) => socket.join(`user:${userId}`));
  socket.on("joinRestaurant", (restaurantId) => socket.join(`restaurant:${restaurantId}`));
});

const connectDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/hungerapp", {
      serverSelectionTimeoutMS: 5000
    });
    console.log("MongoDB connected");

    if (process.env.SEED_DEMO_DATA !== "false") {
      const result = await seedData();
      console.log("Demo seed ready", result);
    }
  } catch (error) {
    console.warn("MongoDB connection failed. API is running, but database routes need MongoDB.");
    console.warn(error.message);
  }
};

const port = process.env.PORT || 5000;
connectDatabase().finally(() => {
  server.listen(port, () => {
    console.log(`Hunger API listening on http://localhost:${port}`);
  });
});
