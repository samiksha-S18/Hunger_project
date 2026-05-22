import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import UserLayout from "./components/layout/UserLayout";
import { RestaurantLayout, SuperAdminLayout } from "./components/layout/AdminLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import Spinner from "./components/ui/Spinner";

const LoginPage = lazy(() => import("./pages/LoginPage"));
const HomePage = lazy(() => import("./pages/user/HomePage"));
const RestaurantsPage = lazy(() => import("./pages/user/RestaurantsPage"));
const RestaurantDetailPage = lazy(() => import("./pages/user/RestaurantDetailPage"));
const ReviewsPage = lazy(() => import("./pages/user/ReviewsPage"));
const CartPage = lazy(() => import("./pages/user/CartPage"));
const CheckoutPage = lazy(() => import("./pages/user/CheckoutPage"));
const OrderTrackingPage = lazy(() => import("./pages/user/OrderTrackingPage"));
const LiveOrdersPage = lazy(() => import("./pages/user/LiveOrdersPage"));
const ProfileLayout = lazy(() => import("./pages/profile/ProfileLayout"));
const AccountPage = lazy(() => import("./pages/profile/AccountPage"));
const OrdersPage = lazy(() => import("./pages/profile/OrdersPage"));
const ReservationsPage = lazy(() => import("./pages/profile/ReservationsPage"));
const AllergiesPage = lazy(() => import("./pages/profile/AllergiesPage"));
const NotificationsPage = lazy(() => import("./pages/profile/NotificationsPage"));
const PreferencesPage = lazy(() => import("./pages/profile/PreferencesPage"));
const SupportPage = lazy(() => import("./pages/profile/SupportPage"));
const RestaurantDashboard = lazy(() => import("./pages/restaurant/RestaurantDashboard"));
const RestaurantOrders = lazy(() => import("./pages/restaurant/RestaurantOrders"));
const RestaurantReservations = lazy(() => import("./pages/restaurant/RestaurantReservations"));
const RestaurantMenu = lazy(() => import("./pages/restaurant/RestaurantMenu"));
const RestaurantSupport = lazy(() => import("./pages/restaurant/RestaurantSupport"));
const SuperAdminDashboard = lazy(() => import("./pages/superadmin/SuperAdminDashboard"));
const SuperAdminUsers = lazy(() => import("./pages/superadmin/SuperAdminUsers"));
const SuperAdminRestaurants = lazy(() => import("./pages/superadmin/SuperAdminRestaurants"));
const SuperAdminOrders = lazy(() => import("./pages/superadmin/SuperAdminOrders"));
const SuperAdminSupport = lazy(() => import("./pages/superadmin/SuperAdminSupport"));
const SuperAdminReviews = lazy(() => import("./pages/superadmin/SuperAdminReviews"));

export default function App() {
  const location = useLocation();

  return (
    <Suspense fallback={<div className="p-8"><Spinner label="Loading Hunger" /></div>}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<UserLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/restaurants" element={<RestaurantsPage />} />
            <Route path="/restaurant/:id" element={<RestaurantDetailPage />} />
            <Route path="/reviews" element={<ReviewsPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/live-orders" element={<LiveOrdersPage />} />
            <Route path="/order/:id" element={<OrderTrackingPage />} />
            <Route path="/orders" element={<Navigate to="/profile/orders" replace />} />
            <Route path="/orders/:id" element={<Navigate to={`/order/${location.pathname.split("/").at(-1)}`} replace />} />
            <Route path="/profile" element={<ProfileLayout />}>
              <Route index element={<Navigate to="/profile/account" replace />} />
              <Route path="account" element={<AccountPage />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="reservations" element={<ReservationsPage />} />
              <Route path="allergies" element={<AllergiesPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="preferences" element={<PreferencesPage />} />
              <Route path="support" element={<SupportPage />} />
            </Route>
          </Route>
          <Route
            path="/restaurant"
            element={
              <ProtectedRoute roles={["restaurant_admin"]}>
                <RestaurantLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/restaurant/dashboard" replace />} />
            <Route path="dashboard" element={<RestaurantDashboard />} />
            <Route path="orders" element={<RestaurantOrders />} />
            <Route path="reservations" element={<RestaurantReservations />} />
            <Route path="menu" element={<RestaurantMenu />} />
            <Route path="support" element={<RestaurantSupport />} />
          </Route>
          <Route
            path="/superadmin"
            element={
              <ProtectedRoute roles={["super_admin"]}>
                <SuperAdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/superadmin/dashboard" replace />} />
            <Route path="dashboard" element={<SuperAdminDashboard />} />
            <Route path="users" element={<SuperAdminUsers />} />
            <Route path="restaurants" element={<SuperAdminRestaurants />} />
            <Route path="orders" element={<SuperAdminOrders />} />
            <Route path="support" element={<SuperAdminSupport />} />
            <Route path="reviews" element={<SuperAdminReviews />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
}
