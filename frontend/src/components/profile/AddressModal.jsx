import { useEffect, useState } from "react";
import Modal from "../ui/Modal";

const initialAddress = {
  label: "Home",
  house: "",
  street: "",
  city: "Bengaluru",
  pincode: "",
  isDefault: false
};

export default function AddressModal({ open, address, onClose, onSave }) {
  const [form, setForm] = useState(initialAddress);

  useEffect(() => {
    setForm(address || initialAddress);
  }, [address, open]);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = (event) => {
    event.preventDefault();
    onSave(form);
    onClose();
  };

  return (
    <Modal open={open} title={address ? "Edit Address" : "Add New Address"} onClose={onClose}>
      <form className="grid gap-3" onSubmit={submit}>
        <select className="input" value={form.label} onChange={(event) => update("label", event.target.value)}>
          <option>Home</option>
          <option>Work</option>
          <option>Other</option>
        </select>
        <input
          className="input"
          placeholder="House / Flat No"
          value={form.house}
          onChange={(event) => update("house", event.target.value)}
          required
        />
        <input
          className="input"
          placeholder="Street"
          value={form.street}
          onChange={(event) => update("street", event.target.value)}
          required
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            className="input"
            placeholder="City"
            value={form.city}
            onChange={(event) => update("city", event.target.value)}
            required
          />
          <input
            className="input"
            placeholder="Pincode"
            value={form.pincode}
            onChange={(event) => update("pincode", event.target.value.replace(/\D/g, "").slice(0, 6))}
            required
          />
        </div>
        <label className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-sm font-bold text-slate-700">
          <input
            type="checkbox"
            checked={Boolean(form.isDefault)}
            onChange={(event) => update("isDefault", event.target.checked)}
            className="accent-[#6C3FD4]"
          />
          Set as default
        </label>
        <button className="btn-primary w-full">Save Address</button>
      </form>
    </Modal>
  );
}
