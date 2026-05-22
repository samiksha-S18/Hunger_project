import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CreditCard, IndianRupee, MapPin, Smartphone } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import {
  selectCartSubtotal,
  selectDefaultAddress,
  useCartStore,
  useOrderStore,
  useUserStore
} from "../../stores";
import api, { getErrorMessage } from "../../utils/api";
import { currency } from "../../utils/format";
import { mapOrder } from "../../utils/restaurantMapper";
import EmptyState from "../../components/ui/EmptyState";
import { AddressModal } from "../../components/profile";
import { PageTransition } from "../../components/common";

const steps = ["Cart Review", "Address", "Payment", "Placed"];

export default function CheckoutPage() {
  const navigate = useNavigate();
  const items = useCartStore((state) => state.items);
  const restaurantId = useCartStore((state) => state.restaurantId);
  const restaurantName = useCartStore((state) => state.restaurantName);
  const restaurantLogo = useCartStore((state) => state.restaurantLogo);
  const restaurantLocation = useCartStore((state) => state.restaurantLocation);
  const clearCart = useCartStore((state) => state.clearCart);
  const setActiveOrderId = useCartStore((state) => state.setActiveOrderId);
  const subtotal = useCartStore(selectCartSubtotal);
  const addresses = useUserStore((state) => state.addresses);
  const defaultAddress = useUserStore(selectDefaultAddress);
  const addAddress = useUserStore((state) => state.addAddress);
  const addOrder = useOrderStore((state) => state.addOrder);
  const { isAuthenticated } = useAuth();
  const [step, setStep] = useState(1);
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddress?.id || "");
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [payment, setPayment] = useState({ upi: "", cardNumber: "", expiry: "", cvv: "" });
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  const selectedAddress = useMemo(
    () => addresses.find((address) => address.id === selectedAddressId),
    [addresses, selectedAddressId]
  );
  const taxes = Math.round(subtotal * 0.05);
  const deliveryFee = items.length ? 30 : 0;
  const grandTotal = subtotal + taxes + deliveryFee;

  const placeOrder = async () => {
    if (!selectedAddress) {
      toast.error("Select a delivery address");
      setStep(2);
      return;
    }
    if (paymentMethod === "upi" && !payment.upi.trim()) {
      toast.error("Enter a UPI ID");
      return;
    }
    if (paymentMethod === "card" && (!payment.cardNumber || !payment.expiry || !payment.cvv)) {
      toast.error("Enter card details");
      return;
    }

    try {
      if (!isAuthenticated) throw new Error("Please log in to place a live order");
      const { data } = await api.post("/orders", {
        items: items.map((item) => ({
          menuItemId: item.menuItemId || item._id || item.id,
          quantity: item.quantity
        })),
        deliveryAddress: selectedAddress,
        paymentMethod: paymentMethod === "cash" ? "cash_on_delivery" : paymentMethod,
        specialInstructions
      });
      const order = mapOrder(data.order);
      setPlacedOrder(order);
      setActiveOrderId(order.id);
      clearCart();
      setStep(4);
      toast.success("Order sent to restaurant");
    } catch (error) {
      const order = addOrder({
        restaurantId,
        restaurantName,
        restaurantLogo,
        restaurantLocation,
        items,
        deliveryAddress: selectedAddress,
        paymentMethod,
        paymentInfo: paymentMethod === "cash" ? "Cash on Delivery" : payment,
        subtotal,
        taxes,
        deliveryFee,
        totalAmount: grandTotal,
        status: "Confirmed",
        trackingStep: 0,
        estimatedMinutes: 40,
        specialInstructions
      });

      setPlacedOrder(order);
      setActiveOrderId(order.id);
      clearCart();
      setStep(4);
      toast.error(getErrorMessage(error));
    }
  };

  if (!items.length && !placedOrder) {
    return <EmptyState title="No items for checkout" text="Add items to your cart before checkout." />;
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-5xl space-y-5">
        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-4 gap-2">
            {steps.map((label, index) => (
              <div key={label} className="text-center">
                <div
                  className={`mx-auto grid h-9 w-9 place-items-center rounded-full text-sm font-black ${
                    step >= index + 1 ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {index + 1}
                </div>
                <p className="mt-2 text-xs font-bold text-slate-600">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {step === 1 && (
          <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h1 className="text-2xl font-black text-slate-950">Cart Review</h1>
              <div className="mt-4 grid gap-3">
                {items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3">
                    <div>
                      <p className="font-black text-slate-950">{item.quantity}x {item.name}</p>
                      <p className="text-sm text-slate-500">{restaurantName}</p>
                    </div>
                    <p className="font-black">{currency(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
              <textarea
                className="input mt-4 min-h-24"
                placeholder="Any allergy note or cooking instruction for the restaurant?"
                value={specialInstructions}
                onChange={(event) => setSpecialInstructions(event.target.value)}
              />
            </div>
            <aside className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-black text-slate-950">Total</h2>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between"><span>Subtotal</span><b>{currency(subtotal)}</b></div>
                <div className="flex justify-between"><span>Taxes</span><b>{currency(taxes)}</b></div>
                <div className="flex justify-between"><span>Delivery</span><b>{currency(deliveryFee)}</b></div>
                <div className="flex justify-between border-t border-gray-100 pt-3 text-lg font-black"><span>Grand total</span><span>{currency(grandTotal)}</span></div>
              </div>
              <button className="btn-primary mt-5 w-full" onClick={() => setStep(2)}>
                Proceed to Checkout
              </button>
            </aside>
          </section>
        )}

        {step === 2 && (
          <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <h1 className="text-2xl font-black text-slate-950">Select Delivery Address</h1>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {addresses.map((address) => (
                <button
                  key={address.id}
                  type="button"
                  onClick={() => setSelectedAddressId(address.id)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    selectedAddressId === address.id ? "border-brand-600 bg-brand-50" : "border-gray-100 bg-white"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="flex items-center gap-2 font-black text-slate-950">
                        <MapPin size={17} className="text-brand-600" /> {address.label}
                      </p>
                      <p className="mt-2 text-sm text-slate-500">{address.fullAddress}</p>
                    </div>
                    <span className="grid h-5 w-5 place-items-center rounded-full border border-brand-600">
                      {selectedAddressId === address.id && <span className="h-3 w-3 rounded-full bg-brand-600" />}
                    </span>
                  </div>
                  {address.isDefault && <p className="mt-3 text-xs font-black text-[#1D9E75]">Default address</p>}
                </button>
              ))}
            </div>
            <button className="btn-secondary mt-4 w-full" onClick={() => setAddressModalOpen(true)}>
              Add New Address
            </button>
            <div className="mt-5 flex flex-wrap justify-between gap-3">
              <button className="btn-secondary" onClick={() => setStep(1)}>Back</button>
              <button className="btn-primary" onClick={() => setStep(3)} disabled={!selectedAddressId}>
                Continue to Payment
              </button>
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h1 className="text-2xl font-black text-slate-950">Payment</h1>
              <div className="mt-4 grid gap-3">
                {[
                  ["upi", "UPI", Smartphone],
                  ["card", "Credit/Debit Card", CreditCard],
                  ["cash", "Cash on Delivery", IndianRupee]
                ].map(([value, label, Icon]) => (
                  <label key={value} className="flex items-center gap-3 rounded-2xl border border-gray-100 p-4 font-bold">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === value}
                      onChange={() => setPaymentMethod(value)}
                      className="accent-brand-600"
                    />
                    <Icon size={20} className="text-brand-600" />
                    {label}
                  </label>
                ))}
              </div>

              {paymentMethod === "upi" && (
                <input
                  className="input mt-4"
                  placeholder="Enter UPI ID"
                  value={payment.upi}
                  onChange={(event) => setPayment({ ...payment, upi: event.target.value })}
                />
              )}
              {paymentMethod === "card" && (
                <div className="mt-4 grid gap-3">
                  <input
                    className="input"
                    placeholder="Card number"
                    value={payment.cardNumber}
                    onChange={(event) => setPayment({ ...payment, cardNumber: event.target.value.replace(/\D/g, "").slice(0, 16) })}
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input className="input" placeholder="MM/YY" value={payment.expiry} onChange={(event) => setPayment({ ...payment, expiry: event.target.value })} />
                    <input className="input" placeholder="CVV" value={payment.cvv} onChange={(event) => setPayment({ ...payment, cvv: event.target.value.replace(/\D/g, "").slice(0, 3) })} />
                  </div>
                </div>
              )}
            </div>

            <aside className="h-max rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-black text-slate-950">Pay {currency(grandTotal)}</h2>
              <p className="mt-2 text-sm text-slate-500">{selectedAddress?.fullAddress}</p>
              <div className="mt-5 flex flex-wrap justify-between gap-3">
                <button className="btn-secondary" onClick={() => setStep(2)}>Back</button>
                <button className="btn-primary" onClick={placeOrder}>Place Order</button>
              </div>
            </aside>
          </section>
        )}

        {step === 4 && placedOrder && (
          <section className="rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#1D9E75] text-4xl text-white animate-[softPulse_1.2s_ease-in-out_infinite]">
              ✓
            </div>
            <h1 className="mt-5 text-3xl font-black text-slate-950">Order placed!</h1>
            <p className="mt-2 text-slate-500">Order ID: <span className="font-black text-slate-950">{placedOrder.id}</span></p>
            <p className="mt-1 text-slate-500">Estimated delivery: <span className="font-black">35-45 mins</span></p>
            <button className="btn-primary mt-6" onClick={() => navigate(`/order/${placedOrder.id}`)}>
              Track Order
            </button>
          </section>
        )}

        <AddressModal
          open={addressModalOpen}
          onClose={() => setAddressModalOpen(false)}
          onSave={(address) => {
            const id = address.id || `addr-${Date.now()}`;
            addAddress({ ...address, id });
            setSelectedAddressId(id);
          }}
        />
      </div>
    </PageTransition>
  );
}
