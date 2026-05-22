import { useRef, useState } from "react";
import { CreditCard, Edit3, Plus, Trash2, Upload } from "lucide-react";
import toast from "react-hot-toast";
import { useUserStore } from "../../stores";
import { AddressModal } from "../../components/profile";
import Modal from "../../components/ui/Modal";

export default function AccountPage() {
  const photoRef = useRef(null);
  const {
    profile,
    addresses,
    bankDetails,
    updateProfile,
    addAddress,
    updateAddress,
    deleteAddress,
    addUpiId,
    deleteCard
  } = useUserStore();
  const [form, setForm] = useState(profile);
  const [upi, setUpi] = useState("");
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteText, setDeleteText] = useState("");

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const save = (event) => {
    event.preventDefault();
    updateProfile(form);
    toast.success("Profile saved");
  };

  const handlePhoto = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      update("avatar", reader.result);
      updateProfile({ avatar: reader.result });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-5">
      <form className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm" onSubmit={save}>
        <h1 className="text-2xl font-black text-slate-950">Account & Privacy</h1>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="grid gap-2">
            <span className="text-sm font-black text-slate-700">Full Name</span>
            <input className="input" value={form.fullName} onChange={(event) => update("fullName", event.target.value)} />
          </label>
          <div className="grid gap-2">
            <span className="text-sm font-black text-slate-700">Gender</span>
            <div className="flex flex-wrap gap-2">
              {["Male", "Female", "Other"].map((gender) => (
                <label key={gender} className="flex items-center gap-2 rounded-full border border-gray-100 px-4 py-2 text-sm font-bold">
                  <input
                    type="radio"
                    name="gender"
                    checked={form.gender === gender}
                    onChange={() => update("gender", gender)}
                    className="accent-brand-600"
                  />
                  {gender}
                </label>
              ))}
            </div>
          </div>
          <label className="grid gap-2">
            <span className="text-sm font-black text-slate-700">Phone Number</span>
            <span className="flex gap-2">
              <input className="input" value={form.phone} onChange={(event) => update("phone", event.target.value.replace(/\D/g, "").slice(0, 10))} />
              <button type="button" className="btn-secondary shrink-0" onClick={() => toast.success("OTP verified")}>Verify</button>
            </span>
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-black text-slate-700">Email Address</span>
            <input className="input" type="email" value={form.email} onChange={(event) => update("email", event.target.value)} />
          </label>
          <label className="grid gap-2">
            <span className="text-sm font-black text-slate-700">Date of Birth</span>
            <input className="input" type="date" value={form.dateOfBirth} onChange={(event) => update("dateOfBirth", event.target.value)} />
          </label>
          <div className="grid gap-2">
            <span className="text-sm font-black text-slate-700">Profile Photo</span>
            <div className="flex flex-wrap gap-2">
              <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
              <button type="button" className="btn-secondary" onClick={() => photoRef.current?.click()}>
                <Upload size={17} /> Upload New
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  update("avatar", "");
                  updateProfile({ avatar: "" });
                }}
              >
                Remove Current
              </button>
            </div>
          </div>
        </div>
        <button className="btn-primary mt-5 w-full">Save Changes</button>
      </form>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-black text-slate-950">Saved Addresses</h2>
          <button className="btn-primary" onClick={() => { setEditingAddress(null); setAddressModalOpen(true); }}>
            <Plus size={17} /> Add New Address
          </button>
        </div>
        <div className="mt-4 grid gap-3">
          {addresses.map((address) => (
            <article key={address.id} className="rounded-2xl border border-gray-100 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-black text-slate-950">{address.label} {address.isDefault && <span className="text-xs text-[#1D9E75]">(Default)</span>}</p>
                  <p className="mt-1 text-sm text-slate-500">{address.fullAddress}</p>
                </div>
                <div className="flex gap-2">
                  <button className="btn-secondary" onClick={() => { setEditingAddress(address); setAddressModalOpen(true); }}><Edit3 size={16} /> Edit</button>
                  <button className="btn-danger" onClick={() => deleteAddress(address.id)}><Trash2 size={16} /> Delete</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-black text-slate-950">Bank Details</h2>
        <div className="mt-4 grid gap-5 lg:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-black text-slate-700">Saved UPI IDs</p>
            <div className="grid gap-2">
              {bankDetails.upiIds.map((entry) => (
                <div key={entry} className="rounded-xl bg-slate-50 p-3 text-sm font-bold">{entry}</div>
              ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input className="input" placeholder="newid@upi" value={upi} onChange={(event) => setUpi(event.target.value)} />
              <button
                className="btn-primary shrink-0"
                onClick={() => {
                  if (!upi.trim()) return;
                  addUpiId(upi.trim());
                  setUpi("");
                }}
              >
                Add
              </button>
            </div>
          </div>
          <div>
            <p className="mb-3 text-sm font-black text-slate-700">Saved Cards</p>
            <div className="grid gap-2">
              {bankDetails.cards.map((card) => (
                <div key={card.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3">
                  <p className="flex items-center gap-2 text-sm font-bold"><CreditCard size={17} /> {card.brand} ending {card.last4} · {card.expiry}</p>
                  <button className="text-danger-500" onClick={() => deleteCard(card.id)} aria-label="Delete card">
                    <Trash2 size={17} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-black text-danger-500">Danger Zone</h2>
        <p className="mt-1 text-sm text-slate-500">Delete Account requires a typed confirmation.</p>
        <button className="btn-danger mt-4" onClick={() => setDeleteOpen(true)}>Delete Account</button>
      </section>

      <AddressModal
        open={addressModalOpen}
        address={editingAddress}
        onClose={() => setAddressModalOpen(false)}
        onSave={(address) => {
          if (editingAddress) updateAddress(editingAddress.id, address);
          else addAddress(address);
        }}
      />

      <Modal open={deleteOpen} title="Delete Account" onClose={() => setDeleteOpen(false)}>
        <p className="text-sm text-slate-600">Type DELETE to confirm account deletion.</p>
        <input className="input mt-3" value={deleteText} onChange={(event) => setDeleteText(event.target.value)} placeholder="DELETE" />
        <button
          className="btn-danger mt-4 w-full"
          disabled={deleteText !== "DELETE"}
          onClick={() => {
            toast.success("Account deletion confirmed for this mock profile");
            setDeleteOpen(false);
            setDeleteText("");
          }}
        >
          Delete Account
        </button>
      </Modal>
    </div>
  );
}
