import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { LifeBuoy, LogOut, Save, Trash2, UserCircle } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import api, { getErrorMessage } from "../../utils/api";
import SafeImage from "../../components/ui/SafeImage";

const linkClass = ({ isActive }) =>
  `font-bold ${isActive ? "text-white" : "text-brand-100 hover:text-white"}`;

export function RestaurantLayout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [restaurant, setRestaurant] = useState(null);
  const [profileForm, setProfileForm] = useState({
    name: "",
    description: "",
    address: "",
    phone: "",
    email: "",
    cuisineTypes: ""
  });

  useEffect(() => {
    if (!open) return;
    api
      .get("/admin/restaurant/dashboard")
      .then(({ data }) => {
        setRestaurant(data.restaurant);
        setProfileForm({
          name: data.restaurant?.name || "",
          description: data.restaurant?.description || "",
          address: data.restaurant?.address || "",
          phone: data.restaurant?.phone || "",
          email: data.restaurant?.email || "",
          cuisineTypes: data.restaurant?.cuisineTypes?.join(", ") || ""
        });
      })
      .catch((error) => toast.error(getErrorMessage(error)));
  }, [open]);

  const updateProfile = async (event) => {
    event.preventDefault();
    try {
      const { data } = await api.put("/admin/restaurant/profile", profileForm);
      setRestaurant(data.restaurant);
      toast.success("Restaurant profile saved");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const deleteAccount = async () => {
    if (!window.confirm("Delete this restaurant admin account permanently?")) return;
    try {
      await api.delete("/admin/restaurant/account");
      toast.success("Restaurant account deleted");
      logout();
      navigate("/login", { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 bg-brand-700 text-white shadow-sm">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/restaurant/dashboard" className="text-2xl font-black">
            Hunger 😋
          </Link>
          <nav className="hidden gap-6 md:flex">
            <NavLink to="/restaurant/dashboard" className={linkClass}>
              Home
            </NavLink>
            <NavLink to="/restaurant/orders" className={linkClass}>
              Orders
            </NavLink>
            <NavLink to="/restaurant/reservations" className={linkClass}>
              Reservations
            </NavLink>
            <NavLink to="/restaurant/menu" className={linkClass}>
              Items
            </NavLink>
            <NavLink to="/restaurant/support" className={linkClass}>
              Support
            </NavLink>
          </nav>
          <button onClick={() => setOpen(true)} className="rounded-full p-2 hover:bg-white/10" aria-label="Open profile">
            <UserCircle />
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">
        <Outlet />
      </main>
      {open && (
        <div className="fixed inset-0 z-50 bg-black/40" onClick={() => setOpen(false)}>
          <aside className="ml-auto h-full w-full max-w-md overflow-y-auto bg-white p-5" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center gap-3 border-b pb-4">
              <SafeImage
                src={user?.profilePic}
                fallback="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80"
                alt={user?.name}
                className="h-14 w-14 rounded-full object-cover"
              />
              <div>
                <h2 className="font-black text-slate-950">{user?.name}</h2>
                <p className="text-sm text-slate-500">{user?.email}</p>
              </div>
            </div>
            <form className="mt-5 grid gap-3 rounded-lg border border-slate-200 p-4" onSubmit={updateProfile}>
              <h3 className="font-black text-slate-950">Restaurant Account</h3>
              <input className="input" placeholder="Restaurant name" value={profileForm.name} onChange={(event) => setProfileForm({ ...profileForm, name: event.target.value })} />
              <input className="input" placeholder="Phone" value={profileForm.phone} onChange={(event) => setProfileForm({ ...profileForm, phone: event.target.value })} />
              <input className="input" placeholder="Email" value={profileForm.email} onChange={(event) => setProfileForm({ ...profileForm, email: event.target.value })} />
              <input className="input" placeholder="Address" value={profileForm.address} onChange={(event) => setProfileForm({ ...profileForm, address: event.target.value })} />
              <input className="input" placeholder="Cuisine types" value={profileForm.cuisineTypes} onChange={(event) => setProfileForm({ ...profileForm, cuisineTypes: event.target.value })} />
              <textarea className="input min-h-24" placeholder="Description" value={profileForm.description} onChange={(event) => setProfileForm({ ...profileForm, description: event.target.value })} />
              <p className="text-xs font-bold text-slate-500">
                {restaurant?.isApproved ? "Visible on user panel" : "Waiting for approval"}
              </p>
              <button className="btn-primary">
                <Save size={17} /> Save Details
              </button>
            </form>

            <button className="btn-secondary mt-4 w-full justify-start" onClick={() => { setOpen(false); navigate("/restaurant/support"); }}>
              <LifeBuoy size={18} /> Customer Support
            </button>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                className="btn-secondary"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
              >
                <LogOut size={18} /> Log Out
              </button>
              <button className="btn-danger" onClick={deleteAccount}>
                <Trash2 size={18} /> Delete
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export function SuperAdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-brand-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/superadmin/dashboard" className="text-2xl font-black text-brand-700">
            Hunger Admin
          </Link>
          <nav className="hidden items-center gap-5 md:flex">
            {[
              ["/superadmin/dashboard", "Home"],
              ["/superadmin/users", "Users"],
              ["/superadmin/restaurants", "Restaurants"],
              ["/superadmin/orders", "Orders"],
              ["/superadmin/reviews", "Reviews"],
              ["/superadmin/support", "Support"]
            ].map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => (isActive ? "font-black text-brand-700" : "font-bold text-slate-600")}>
                {label}
              </NavLink>
            ))}
          </nav>
          <button
            className="btn-secondary"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            <LogOut size={17} /> Logout
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
