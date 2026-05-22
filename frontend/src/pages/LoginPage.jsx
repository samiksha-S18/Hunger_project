import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";
import { Eye, EyeOff, Mail, Phone } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../utils/api";
import { roleHome } from "../utils/constants";

const roles = [
  ["user", "Customer"],
  ["restaurant_admin", "Restaurant"],
  ["super_admin", "Admin"]
];

const registerRoles = roles.filter(([value]) => value !== "super_admin");

const demoAccounts = [
  ["user", "Customer Demo", "customer@hunger.dev", "password123"],
  ["restaurant_admin", "Restaurant Demo", "owner@hunger.dev", "password123"],
  ["restaurant_admin", "New Restro Demo", "demo.restaurant@hunger.dev", "password123"],
  ["super_admin", "Super Admin", "super@hunger.dev", "password123"]
];

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, login, register, googleLogin } = useAuth();
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const [role, setRole] = useState("user");
  const [method, setMethod] = useState("email");
  const [isRegistering, setIsRegistering] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    restaurantName: "",
    restaurantAddress: "",
    cuisineTypes: "",
    otp: "",
    password: "",
    confirmPassword: "",
    remember: true
  });

  useEffect(() => {
    if (role === "super_admin" && isRegistering) {
      setIsRegistering(false);
    }
  }, [role, isRegistering]);

  if (user) return <Navigate to={roleHome[user.role] || "/"} replace />;

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const isRestaurantSignup = isRegistering && role === "restaurant_admin";

  const useDemo = ([demoRole, , email, password]) => {
    setRole(demoRole);
    setMethod("email");
    setIsRegistering(false);
    setForm((current) => ({ ...current, email, password, phone: "", otp: "" }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      const payloadRole = role === "super_admin" ? "super_admin" : role;
      let nextUser;

      if (isRegistering) {
        if (form.password !== form.confirmPassword) {
          toast.error("Passwords do not match");
          return;
        }
        nextUser = await register({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          role: role === "restaurant_admin" ? "restaurant_admin" : "user",
          restaurantName: form.restaurantName,
          restaurantAddress: form.restaurantAddress,
          cuisineTypes: form.cuisineTypes
        });
        toast.success(role === "restaurant_admin" ? "Restaurant account created" : "Welcome to Hunger");
      } else if (method === "phone") {
        nextUser = await login({ phone: form.phone, otp: form.otp, role: payloadRole });
      } else {
        nextUser = await login({ email: form.email, password: form.password, role: payloadRole });
      }

      navigate(roleHome[nextUser.role] || "/", { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-950">
      <div className="grid min-h-screen lg:grid-cols-[0.95fr_1.05fr]">
        <section className="relative overflow-hidden bg-brand-950 px-6 py-12 text-white">
          {["🍕", "🍔", "🍜", "🥗", "🍩", "🥤"].map((item, index) => (
            <span
              key={item}
              className="food-float text-6xl"
              style={{
                left: `${10 + index * 14}%`,
                animationDuration: `${8 + index}s`,
                animationDelay: `${index * 0.35}s`
              }}
            >
              {item}
            </span>
          ))}
          <div className="relative z-10 flex h-full min-h-[320px] flex-col justify-center">
            <p className="text-sm font-black uppercase text-brand-100">Hunger</p>
            <h1 className="mt-3 max-w-xl text-5xl font-black sm:text-6xl">Hunger 😋</h1>
            <p className="mt-5 max-w-lg text-lg font-semibold text-brand-100">
              Purple-powered food delivery for customers, restaurants, and admins.
            </p>
          </div>
        </section>

        <section className="flex items-center justify-center bg-white px-4 py-8">
          <div className="w-full max-w-xl rounded-lg border border-brand-100 bg-white p-5 shadow-soft sm:p-7">
            <div className={`grid rounded-lg bg-brand-50 p-1 ${isRegistering ? "grid-cols-2" : "grid-cols-3"}`}>
              {(isRegistering ? registerRoles : roles).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setRole(value)}
                  className={`rounded-md px-3 py-2 text-sm font-black ${role === value ? "bg-brand-600 text-white" : "text-brand-700"}`}
                >
                  {label}
                </button>
              ))}
            </div>
            {!isRegistering && role === "super_admin" && (
              <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm font-semibold text-slate-600">
                Super admin accounts cannot be registered here. Use an existing admin account to log in.
              </p>
            )}

            {!isRegistering && (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {demoAccounts.map((account) => (
                  <button
                    key={account[1]}
                    type="button"
                    onClick={() => useDemo(account)}
                    className="rounded-lg border border-brand-100 bg-brand-50 px-3 py-2 text-left text-sm font-black text-brand-700 transition hover:bg-brand-100"
                  >
                    {account[1]}
                    <span className="block truncate text-xs font-semibold text-slate-500">{account[2]}</span>
                  </button>
                ))}
              </div>
            )}

            {googleClientId && (
              <>
                <div className="mt-5 overflow-hidden rounded-lg border border-slate-200">
                  <GoogleLogin
                    onSuccess={async (credentialResponse) => {
                      try {
                        const nextUser = await googleLogin(credentialResponse.credential, role);
                        navigate(roleHome[nextUser.role] || "/", { replace: true });
                      } catch (error) {
                        toast.error(getErrorMessage(error));
                      }
                    }}
                    onError={() => toast.error("Google login failed")}
                    width="100%"
                    text="continue_with"
                  />
                </div>

                <div className="my-5 flex items-center gap-3 text-xs font-bold uppercase text-slate-400">
                  <span className="h-px flex-1 bg-slate-200" />
                  Or
                  <span className="h-px flex-1 bg-slate-200" />
                </div>
              </>
            )}

            {!isRegistering && (
              <div className="mb-4 mt-5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setMethod("email")}
                  className={`btn-secondary ${method === "email" ? "border-brand-600 bg-brand-50" : ""}`}
                >
                  <Mail size={18} /> Email
                </button>
                <button
                  type="button"
                  onClick={() => setMethod("phone")}
                  className={`btn-secondary ${method === "phone" ? "border-brand-600 bg-brand-50" : ""}`}
                >
                  <Phone size={18} /> Phone
                </button>
              </div>
            )}

            <form className="grid gap-3" onSubmit={submit}>
              {isRegistering && (
                <input className="input" placeholder="Name" value={form.name} onChange={(event) => update("name", event.target.value)} required />
              )}

              {isRestaurantSignup && (
                <div className="grid gap-3 rounded-lg border border-brand-100 bg-brand-50 p-3">
                  <p className="text-sm font-black text-brand-700">Restaurant Details</p>
                  <input
                    className="input"
                    placeholder="Restaurant name"
                    value={form.restaurantName}
                    onChange={(event) => update("restaurantName", event.target.value)}
                    required
                  />
                  <input
                    className="input"
                    placeholder="Restaurant full address"
                    value={form.restaurantAddress}
                    onChange={(event) => update("restaurantAddress", event.target.value)}
                    required
                  />
                  <input
                    className="input"
                    placeholder="Cuisines, e.g. Biryani, North Indian"
                    value={form.cuisineTypes}
                    onChange={(event) => update("cuisineTypes", event.target.value)}
                  />
                </div>
              )}

              {(method === "email" || isRegistering) && (
                <input
                  className="input"
                  placeholder="Email"
                  type="email"
                  value={form.email}
                  onChange={(event) => update("email", event.target.value)}
                  required={method === "email" || isRegistering}
                />
              )}

              {(method === "phone" || isRegistering) && (
                <input
                  className="input"
                  placeholder="+91 Phone number"
                  value={form.phone}
                  onChange={(event) => update("phone", event.target.value.replace(/\D/g, "").slice(0, 10))}
                  required={method === "phone" || isRegistering}
                />
              )}

              {!isRegistering && method === "phone" && (
                <input className="input" placeholder="OTP" value={form.otp} onChange={(event) => update("otp", event.target.value)} required />
              )}

              {(method === "email" || isRegistering) && (
                <div className="relative">
                  <input
                    className="input pr-12"
                    placeholder="Password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={(event) => update("password", event.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                    onClick={() => setShowPassword((current) => !current)}
                    aria-label="Toggle password"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              )}

              {isRegistering && (
                <input
                  className="input"
                  placeholder="Confirm password"
                  type="password"
                  value={form.confirmPassword}
                  onChange={(event) => update("confirmPassword", event.target.value)}
                  required
                />
              )}

              {!isRegistering && (
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                  <input type="checkbox" checked={form.remember} onChange={(event) => update("remember", event.target.checked)} className="accent-brand-600" />
                  Remember me
                </label>
              )}

              <button className="btn-primary mt-2 w-full" disabled={busy}>
                {busy
                  ? "Please wait..."
                  : isRestaurantSignup
                    ? "Register Restaurant"
                    : isRegistering
                      ? "Register"
                      : "Login"}
              </button>
            </form>

            {role !== "super_admin" && (
              <button className="mt-5 w-full text-center text-sm font-black text-brand-700" onClick={() => setIsRegistering((current) => !current)}>
                {isRegistering
                  ? "Already have an account? Login"
                  : role === "restaurant_admin"
                    ? "New restaurant partner? Register"
                    : "New user? Register"}
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
