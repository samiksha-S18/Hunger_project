import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../../utils/api";
import { allergens, fallbackFood, menuImage } from "../../utils/constants";
import { currency } from "../../utils/format";
import Modal from "../../components/ui/Modal";
import SafeImage from "../../components/ui/SafeImage";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";

const initialForm = {
  name: "",
  description: "",
  price: "",
  category: "Recommended",
  isVeg: true,
  allergens: [],
  image: null
};

export default function RestaurantMenu() {
  const [restaurant, setRestaurant] = useState(null);
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const dashboard = await api.get("/admin/restaurant/dashboard");
      const current = dashboard.data.restaurant;
      setRestaurant(current);
      const menu = await api.get(`/menu/${current._id}`, { params: { includeUnavailable: true } });
      setItems(menu.data.menuItems);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleAllergen = (item) => {
    setForm((current) => ({
      ...current,
      allergens: current.allergens.includes(item)
        ? current.allergens.filter((entry) => entry !== item)
        : [...current.allergens, item]
    }));
  };

  const submit = async (event) => {
    event.preventDefault();
    try {
      const body = new FormData();
      body.append("restaurantId", restaurant._id);
      Object.entries(form).forEach(([key, value]) => {
        if (key === "allergens") body.append(key, value.join(","));
        else if (key === "image" && value) body.append("image", value);
        else body.append(key, value);
      });
      await api.post("/menu", body);
      toast.success("Menu item added");
      setForm(initialForm);
      setOpen(false);
      load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const updateAvailability = async (item) => {
    await api.put(`/menu/${item._id}`, { isAvailable: !item.isAvailable });
    load();
  };

  const remove = async (item) => {
    if (!window.confirm(`Remove ${item.name}?`)) return;
    await api.delete(`/menu/${item._id}`);
    toast.success("Item removed");
    load();
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-950">Items Management</h1>
          <p className="text-slate-500">{restaurant?.name}</p>
        </div>
        <button className="btn-primary" onClick={() => setOpen(true)}>
          <Plus size={18} /> Add New Item
        </button>
      </div>

      {items.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article key={item._id} className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
              <SafeImage src={item.image || menuImage(item.name)} fallback={fallbackFood} alt={item.name} className="h-44 w-full object-cover" />
              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-black text-slate-950">{item.name}</h2>
                    <p className="text-sm text-slate-500">{item.category}</p>
                  </div>
                  <span className={`rounded-full px-2 py-1 text-xs font-black ${item.isVeg ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                    {item.isVeg ? "Veg" : "Non-Veg"}
                  </span>
                </div>
                <p className="font-black">{currency(item.price)}</p>
                <label className="flex items-center justify-between rounded-lg bg-slate-50 p-3 text-sm font-bold">
                  Available
                  <input type="checkbox" checked={item.isAvailable} onChange={() => updateAvailability(item)} className="accent-brand-600" />
                </label>
                <button className="btn-danger w-full" onClick={() => remove(item)}>
                  <Trash2 size={17} /> Remove Item
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="No menu items" />
      )}

      <Modal open={open} title="Add New Item" onClose={() => setOpen(false)}>
        <form className="grid gap-3" onSubmit={submit}>
          <input className="input" placeholder="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          <textarea className="input min-h-24" placeholder="Description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          <input className="input" placeholder="Price" type="number" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required />
          <select className="input" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
            {["Recommended", "Biryani", "Pizza", "Dosa", "Sides", "Desserts", "Beverages", "Combos"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
          <label className="flex items-center gap-2 rounded-lg bg-slate-50 p-3 font-bold">
            <input type="checkbox" checked={form.isVeg} onChange={(event) => setForm({ ...form, isVeg: event.target.checked })} className="accent-emerald-600" />
            Veg item
          </label>
          <div className="flex flex-wrap gap-2">
            {allergens.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => toggleAllergen(item)}
                className={`rounded-full px-3 py-1 text-sm font-bold ${form.allergens.includes(item) ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-700"}`}
              >
                {item}
              </button>
            ))}
          </div>
          <input className="input" type="file" accept="image/*" onChange={(event) => setForm({ ...form, image: event.target.files[0] })} />
          <button className="btn-primary">Submit</button>
        </form>
      </Modal>
    </div>
  );
}
