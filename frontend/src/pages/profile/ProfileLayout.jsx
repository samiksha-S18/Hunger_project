import { useRef, useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Bell, CalendarClock, HeartPulse, Leaf, LifeBuoy, LogOut, Shield, ShoppingBag, UserRound } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useUserStore } from "../../stores";
import { dateTime, initials } from "../../utils/format";
import SafeImage from "../../components/ui/SafeImage";
import { PageTransition } from "../../components/common";

const links = [
  ["/profile/account", "Account", UserRound],
  ["/profile/orders", "Orders", ShoppingBag],
  ["/profile/reservations", "Reservations", CalendarClock],
  ["/profile/allergies", "Allergies", HeartPulse],
  ["/profile/notifications", "Notifications", Bell],
  ["/profile/preferences", "Preferences", Leaf],
  ["/profile/support", "Support", LifeBuoy]
];

export default function ProfileLayout() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const { logout } = useAuth();
  const profile = useUserStore((state) => state.profile);
  const updateProfile = useUserStore((state) => state.updateProfile);
  const [editingName, setEditingName] = useState(false);
  const [name, setName] = useState(profile.fullName);

  const handleAvatar = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updateProfile({ avatar: reader.result });
    reader.readAsDataURL(file);
  };

  const saveName = () => {
    updateProfile({ fullName: name.trim() || profile.fullName });
    setEditingName(false);
  };

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <PageTransition>
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="h-max rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-4 border-b border-gray-100 pb-4">
            <button
              onClick={() => inputRef.current?.click()}
              className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full bg-brand-50 text-xl font-black text-brand-700"
              aria-label="Change profile photo"
            >
              {profile.avatar ? (
                <SafeImage
                  src={profile.avatar}
                  fallback="https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=300&q=80"
                  alt={profile.fullName}
                  className="h-full w-full object-cover"
                />
              ) : (
                initials(profile.fullName)
              )}
            </button>
            <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                {editingName ? (
                  <input className="input h-10" value={name} onChange={(event) => setName(event.target.value)} />
                ) : (
                  <h1 className="line-clamp-1 text-xl font-black text-slate-950">{profile.fullName}</h1>
                )}
                <button className="text-sm font-black text-brand-700" onClick={editingName ? saveName : () => setEditingName(true)}>
                  {editingName ? "Save" : "Edit"}
                </button>
              </div>
              <p className="mt-1 text-sm text-slate-500">{profile.email}</p>
              <p className="text-xs font-bold text-slate-400">Joined {dateTime(profile.joinedDate)}</p>
            </div>
          </div>

          <nav className="mt-4 grid gap-2">
            {links.map(([to, label, Icon]) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-black transition ${
                    isActive ? "bg-brand-600 text-white" : "text-slate-600 hover:bg-brand-50 hover:text-brand-700"
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 rounded-xl bg-brand-50 p-3 text-sm text-brand-700">
            <p className="flex items-center gap-2 font-black"><Shield size={16} /> Privacy first</p>
            <p className="mt-1 text-xs font-semibold">Your mock profile data stays in this browser.</p>
          </div>
          <button className="btn-danger mt-4 w-full" onClick={handleLogout}>
            <LogOut size={18} /> Log Out
          </button>
        </aside>

        <section>
          <Outlet />
        </section>
      </div>
    </PageTransition>
  );
}
