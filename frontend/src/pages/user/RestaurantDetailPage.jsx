import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { CalendarDays, Clock, Star } from "lucide-react";
import toast from "react-hot-toast";
import { findRestaurant } from "../../data/restaurants";
import { useCartStore, useOrderStore, useUserStore } from "../../stores";
import api, { getErrorMessage } from "../../utils/api";
import { currency } from "../../utils/format";
import { mapRestaurant } from "../../utils/restaurantMapper";
import { fallbackFood, foodImage, menuImage } from "../../utils/constants";
import EmptyState from "../../components/ui/EmptyState";
import Modal from "../../components/ui/Modal";
import SafeImage from "../../components/ui/SafeImage";
import { AllergyWarningModal, FoodMark, ListSkeleton, PageTransition } from "../../components/common";

const matchesAllergy = (itemAllergens = [], userAllergies = []) =>
  itemAllergens.filter((allergen) =>
    userAllergies.some((entry) => entry.toLowerCase() === allergen.toLowerCase())
  );

export default function RestaurantDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const fallbackRestaurant = findRestaurant(id);
  const addItem = useCartStore((state) => state.addItem);
  const addReservation = useOrderStore((state) => state.addReservation);
  const allergies = useUserStore((state) => state.allergies);
  const vegMode = useUserStore((state) => state.preferences.vegMode);
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [restaurant, setRestaurant] = useState(fallbackRestaurant);
  const [warning, setWarning] = useState(null);
  const [reservationOpen, setReservationOpen] = useState(Boolean(location.state?.reserve));
  const [reservation, setReservation] = useState({
    date: "",
    time: "",
    guests: 2,
    specialRequest: ""
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      api.get(`/restaurants/${id}`),
      api.get(`/restaurants/${id}/menu`, { params: { veg: vegMode ? "true" : undefined } })
    ])
      .then(([restaurantResponse, menuResponse]) => {
        if (active) {
          setRestaurant(mapRestaurant(restaurantResponse.data.restaurant, menuResponse.data.menuItems || []));
        }
      })
      .catch(() => {
        if (active) setRestaurant(findRestaurant(id));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, vegMode]);

  const menu = useMemo(() => {
    if (!restaurant) return [];
    return restaurant.menu.filter((item) => !vegMode || item.isVeg);
  }, [restaurant, vegMode]);

  const categories = useMemo(() => ["All", ...new Set(menu.map((item) => item.category))], [menu]);
  const visibleItems = activeCategory === "All" ? menu : menu.filter((item) => item.category === activeCategory);

  const finishAdd = (item) => {
    addItem(item, restaurant);
    toast.success(`${item.name} added to cart`);
  };

  const handleAdd = (item) => {
    const matches = matchesAllergy(item.allergens, allergies);
    if (matches.length) {
      setWarning({ item, matches });
      return;
    }
    finishAdd(item);
  };

  const submitReservation = async (event) => {
    event.preventDefault();
    try {
      const { data } = await api.post("/reservations", {
        restaurantId: restaurant.id,
        date: reservation.date,
        time: reservation.time,
        numberOfGuests: Number(reservation.guests),
        specialRequest: reservation.specialRequest
      });
      toast.success("Reservation request sent");
      setReservationOpen(false);
      navigate("/profile/reservations", { state: { openReservationId: data.reservation?._id } });
    } catch (error) {
      addReservation({
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        date: reservation.date,
        time: reservation.time,
        guests: Number(reservation.guests),
        specialRequest: reservation.specialRequest
      });
      toast.error(getErrorMessage(error));
    }
  };

  if (!restaurant) return <EmptyState title="Restaurant not found" />;

  return (
    <PageTransition>
      <div className="space-y-6">
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="relative h-72 bg-brand-50">
            <SafeImage src={restaurant.image || foodImage(restaurant.name)} fallback={fallbackFood} alt={restaurant.name} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4 text-white">
              <div className="flex items-center gap-4">
                <SafeImage src={restaurant.logo || foodImage(restaurant.name)} fallback={fallbackFood} alt="" className="h-20 w-20 rounded-2xl border-4 border-white object-cover" />
                <div>
                  <h1 className="text-3xl font-black">{restaurant.name}</h1>
                  <p className="font-semibold text-white/85">{restaurant.cuisine.join(", ")}</p>
                  <p className="text-sm text-white/80">{restaurant.address}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#1D9E75] px-3 py-2 text-sm font-black">
                  <Star size={16} fill="white" /> {restaurant.rating.toFixed(1)}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-2 text-sm font-black text-brand-700">
                  <Clock size={16} /> {restaurant.deliveryTime}
                </span>
                <button className="btn-primary bg-white text-brand-700 hover:bg-brand-50" onClick={() => setReservationOpen(true)}>
                  <CalendarDays size={18} /> Book a Table
                </button>
              </div>
            </div>
          </div>
        </section>

        {vegMode && (
          <span className="inline-flex rounded-full bg-[#1D9E75] px-4 py-2 text-sm font-black text-white">
            Showing Veg Only 🌿
          </span>
        )}

        <section className="flex gap-3 overflow-x-auto hide-scrollbar">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`min-w-max rounded-full px-4 py-2 text-sm font-black ${
                activeCategory === category ? "bg-brand-600 text-white" : "bg-white text-slate-700 ring-1 ring-gray-100"
              }`}
            >
              {category}
            </button>
          ))}
        </section>

        <section className="grid gap-4">
          {loading ? (
            <ListSkeleton count={4} variant="row" />
          ) : visibleItems.length ? (
            visibleItems.map((item) => (
              <article key={item.id} className="grid gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:grid-cols-[1fr_150px]">
                <div>
                  <div className="flex items-center gap-2">
                    <FoodMark isVeg={item.isVeg} />
                    <h3 className="text-lg font-black text-slate-950">{item.name}</h3>
                  </div>
                  <p className="mt-1 font-black text-slate-900">{currency(item.price)}</p>
                  <p className="mt-2 max-w-2xl text-sm text-slate-500">{item.description}</p>
                  {item.allergens.length > 0 && (
                    <p className="mt-2 text-xs font-bold text-amber-700">Contains: {item.allergens.join(", ")}</p>
                  )}
                </div>
                <div className="relative h-36 overflow-hidden rounded-2xl bg-brand-50">
                  <SafeImage src={item.image || menuImage(item.name)} fallback={fallbackFood} alt={item.name} className="h-full w-full object-cover" />
                  <button
                    className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-white px-6 py-2 font-black text-brand-700 shadow"
                    onClick={() => handleAdd(item)}
                  >
                    Add
                  </button>
                </div>
              </article>
            ))
          ) : (
            <EmptyState title="No menu items found" text="Try another category or turn off veg mode in profile preferences." />
          )}
        </section>

        <AllergyWarningModal
          warning={warning}
          onProceed={() => {
            finishAdd(warning.item);
            setWarning(null);
          }}
          onRemove={() => setWarning(null)}
        />

        <Modal open={reservationOpen} title="Reserve a Table" onClose={() => setReservationOpen(false)}>
          <form className="grid gap-3" onSubmit={submitReservation}>
            <input
              className="input"
              type="date"
              value={reservation.date}
              onChange={(event) => setReservation({ ...reservation, date: event.target.value })}
              required
            />
            <input
              className="input"
              type="time"
              value={reservation.time}
              onChange={(event) => setReservation({ ...reservation, time: event.target.value })}
              required
            />
            <input
              className="input"
              type="number"
              min="1"
              value={reservation.guests}
              onChange={(event) => setReservation({ ...reservation, guests: event.target.value })}
              required
            />
            <textarea
              className="input min-h-24"
              placeholder="Special request"
              value={reservation.specialRequest}
              onChange={(event) => setReservation({ ...reservation, specialRequest: event.target.value })}
            />
            <button className="btn-primary">Submit</button>
          </form>
        </Modal>
      </div>
    </PageTransition>
  );
}
