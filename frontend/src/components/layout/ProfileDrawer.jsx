import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, Home, Leaf, LifeBuoy, LogOut, MapPin, ShieldAlert, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { allergens } from "../../utils/constants";
import SafeImage from "../ui/SafeImage";

export default function ProfileDrawer({ open, onClose }) {
  const navigate = useNavigate();
  const { user, logout, updateProfile, updateAllergies, addAddress, deleteAddress, deleteAccount } = useAuth();
  const [address, setAddress] = useState({ label: "Home", fullAddress: "", lat: 28.6315, lng: 77.2167 });
  const [localAllergies, setLocalAllergies] = useState(user?.allergies || []);

  if (!open || !user) return null;

  const toggleAllergen = (item) => {
    setLocalAllergies((current) =>
      current.includes(item) ? current.filter((entry) => entry !== item) : [...current, item]
    );
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this account permanently?")) return;
    await deleteAccount();
    toast.success("Account deleted");
    navigate("/login");
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/35" onClick={onClose}>
      <aside
        className="ml-auto h-full w-full max-w-md overflow-y-auto bg-white p-5 shadow-soft"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <SafeImage
              src={user.profilePic}
              fallback="https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=300&q=80"
              alt={user.name}
              className="h-14 w-14 rounded-full object-cover"
            />
            <div>
              <h2 className="font-black text-slate-950">{user.name}</h2>
              <p className="text-sm text-slate-500">{user.email || user.phone}</p>
            </div>
          </div>
          <button className="rounded-full p-2 hover:bg-brand-50" onClick={onClose} aria-label="Close profile">
            <X size={19} />
          </button>
        </div>

        <div className="mt-6 grid gap-3">
          <Link to="/orders" onClick={onClose} className="btn-secondary justify-start">
            <Home size={18} /> Order History
          </Link>
          <Link to="/reviews" onClick={onClose} className="btn-secondary justify-start">
            <ShieldAlert size={18} /> Reviews
          </Link>
          <Link to="/profile/support" onClick={onClose} className="btn-secondary justify-start">
            <LifeBuoy size={18} /> Customer Support
          </Link>
        </div>

        <section className="mt-6 rounded-lg border border-slate-200 p-4">
          <h3 className="mb-3 flex items-center gap-2 font-black text-slate-950">
            <Leaf size={18} className="text-emerald-600" /> Preferences
          </h3>
          <label className="flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm font-bold">
            Veg Mode
            <input
              type="checkbox"
              checked={Boolean(user.vegMode)}
              onChange={(event) => updateProfile({ vegMode: event.target.checked })}
              className="h-5 w-5 accent-emerald-600"
            />
          </label>
          <label className="mt-3 flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm font-bold">
            Notifications
            <input
              type="checkbox"
              checked={Boolean(user.notifications)}
              onChange={(event) => updateProfile({ notifications: event.target.checked })}
              className="h-5 w-5 accent-brand-600"
            />
          </label>
        </section>

        <section className="mt-5 rounded-lg border border-slate-200 p-4">
          <h3 className="mb-3 flex items-center gap-2 font-black text-slate-950">
            <MapPin size={18} className="text-brand-600" /> Addresses
          </h3>
          <div className="grid gap-2">
            {user.addresses?.map((entry) => (
              <div key={entry._id} className="flex items-start justify-between gap-3 rounded-lg bg-slate-50 p-3">
                <div>
                  <p className="text-sm font-black">{entry.label}</p>
                  <p className="text-sm text-slate-500">{entry.fullAddress}</p>
                </div>
                <button className="text-red-600" onClick={() => deleteAddress(entry._id)} aria-label="Delete address">
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
          <div className="mt-3 grid gap-2">
            <input
              className="input"
              placeholder="Label"
              value={address.label}
              onChange={(event) => setAddress({ ...address, label: event.target.value })}
            />
            <input
              className="input"
              placeholder="Full address"
              value={address.fullAddress}
              onChange={(event) => setAddress({ ...address, fullAddress: event.target.value })}
            />
            <button
              className="btn-primary"
              onClick={() => {
                addAddress(address);
                setAddress({ ...address, fullAddress: "" });
              }}
            >
              Add Address
            </button>
          </div>
        </section>

        <section className="mt-5 rounded-lg border border-slate-200 p-4">
          <h3 className="mb-3 flex items-center gap-2 font-black text-slate-950">
            <Bell size={18} className="text-amber-600" /> Allergy Settings
          </h3>
          <label className="flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm font-bold">
            Allergy Alerts
            <input
              type="checkbox"
              checked={Boolean(user.allergyEnabled)}
              onChange={(event) =>
                updateAllergies({ allergies: localAllergies, allergyEnabled: event.target.checked })
              }
              className="h-5 w-5 accent-brand-600"
            />
          </label>
          <div className="mt-3 flex flex-wrap gap-2">
            {allergens.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => toggleAllergen(item)}
                className={`rounded-full px-3 py-1 text-sm font-bold ${
                  localAllergies.includes(item) ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-700"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          <button
            className="btn-secondary mt-3 w-full"
            onClick={() => updateAllergies({ allergies: localAllergies, allergyEnabled: user.allergyEnabled })}
          >
            Save Allergies
          </button>
        </section>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button className="btn-secondary" onClick={handleLogout}>
            <LogOut size={18} /> Log Out
          </button>
          <button className="btn-danger" onClick={handleDelete}>
            <Trash2 size={18} /> Delete
          </button>
        </div>
      </aside>
    </div>
  );
}
