import { useEffect, useMemo, useState } from "react";
import { Camera, X } from "lucide-react";
import toast from "react-hot-toast";
import { restaurants } from "../../data/restaurants";
import { useUserStore } from "../../stores";
import api, { getErrorMessage } from "../../utils/api";
import { emojiRating, shortDate } from "../../utils/format";
import { mapMenuItem, mapRestaurant } from "../../utils/restaurantMapper";
import EmojiRating from "../../components/ui/EmojiRating";
import EmptyState from "../../components/ui/EmptyState";
import SafeImage from "../../components/ui/SafeImage";
import { foodImage } from "../../utils/constants";
import { PageTransition } from "../../components/common";

const firstRestaurant = restaurants[0];
const firstMenuItem = firstRestaurant.menu[0];

const initialReviews = [
  {
    id: "rev1",
    userName: "Anaya",
    restaurantId: "r5",
    foodItemName: "Masala Dosa",
    foodRating: 5,
    serviceRating: 5,
    reviewText: "Crisp dosa, great chutneys, and still hot when it arrived.",
    images: [foodImage("masala dosa")],
    createdAt: "2026-05-12"
  },
  {
    id: "rev2",
    userName: "Rohan",
    restaurantId: "r3",
    foodItemName: "Tiramisu Cup",
    foodRating: 4,
    serviceRating: 4,
    reviewText: "The crust was excellent. Tiramisu disappeared immediately.",
    images: [foodImage("tiramisu cup")],
    createdAt: "2026-05-10"
  }
];

const readImageFiles = (files) =>
  Promise.all(
    files.map(
      (file) =>
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve({ file, preview: reader.result });
          reader.readAsDataURL(file);
        })
    )
  );

export default function ReviewsPage() {
  const profile = useUserStore((state) => state.profile);
  const [sourceRestaurants, setSourceRestaurants] = useState(restaurants);
  const [menuItems, setMenuItems] = useState(firstRestaurant.menu);
  const [reviews, setReviews] = useState(initialReviews);
  const [search, setSearch] = useState("");
  const [images, setImages] = useState([]);
  const [form, setForm] = useState({
    restaurantId: firstRestaurant.id,
    menuItemId: firstMenuItem.id,
    foodItemName: firstMenuItem.name,
    foodRating: 5,
    serviceRating: 5,
    reviewText: ""
  });

  const loadReviews = () =>
    api
      .get("/reviews")
      .then(({ data }) => {
        if (data.reviews?.length) {
          setReviews(
            data.reviews.map((review) => ({
              id: review._id,
              userName: review.userId?.name || "Guest",
              restaurantId: review.restaurantId?._id || review.restaurantId,
              restaurantName: review.restaurantId?.name,
              menuItemId: review.menuItemId?._id || review.menuItemId,
              foodItemName: review.foodItemName || review.menuItemId?.name,
              foodRating: review.foodRating,
              serviceRating: review.serviceRating,
              reviewText: review.reviewText,
              images: review.images || [],
              createdAt: review.createdAt
            }))
          );
        }
      })
      .catch(() => {});

  useEffect(() => {
    api
      .get("/restaurants")
      .then(({ data }) => {
        const mapped = (data.restaurants || []).map((restaurant) => mapRestaurant(restaurant));
        if (mapped.length) {
          setSourceRestaurants(mapped);
          setForm((current) => ({ ...current, restaurantId: mapped[0].id, menuItemId: "", foodItemName: "" }));
        }
      })
      .catch(() => setSourceRestaurants(restaurants));
    loadReviews();
  }, []);

  useEffect(() => {
    const restaurant = sourceRestaurants.find((entry) => entry.id === form.restaurantId);
    const fallbackMenu = restaurant?.menu || [];

    if (fallbackMenu.length) {
      setMenuItems(fallbackMenu);
      setForm((current) => {
        const currentItem = fallbackMenu.find((item) => item.id === current.menuItemId || item.menuItemId === current.menuItemId);
        const nextItem = currentItem || fallbackMenu[0];
        return { ...current, menuItemId: nextItem.id, foodItemName: nextItem.name };
      });
      return;
    }

    setMenuItems([]);
    api
      .get(`/restaurants/${form.restaurantId}/menu`)
      .then(({ data }) => {
        const mappedMenu = (data.menuItems || []).map((item) => mapMenuItem(item));
        setMenuItems(mappedMenu);
        setForm((current) => {
          const currentItem = mappedMenu.find((item) => item.id === current.menuItemId || item.menuItemId === current.menuItemId);
          const nextItem = currentItem || mappedMenu[0];
          return {
            ...current,
            menuItemId: nextItem?.id || "",
            foodItemName: nextItem?.name || ""
          };
        });
      })
      .catch(() => setMenuItems([]));
  }, [form.restaurantId, sourceRestaurants]);

  const visibleReviews = useMemo(() => {
    const query = search.trim().toLowerCase();
    return reviews.filter((review) => {
      const restaurant = sourceRestaurants.find((entry) => entry.id === review.restaurantId);
      return (
        !query ||
        restaurant?.name.toLowerCase().includes(query) ||
        review.restaurantName?.toLowerCase().includes(query) ||
        review.foodItemName?.toLowerCase().includes(query) ||
        review.reviewText.toLowerCase().includes(query)
      );
    });
  }, [reviews, sourceRestaurants, search]);

  const changeRestaurant = (restaurantId) => {
    setForm((current) => ({ ...current, restaurantId, menuItemId: "", foodItemName: "" }));
  };

  const changeMenuItem = (menuItemId) => {
    const selectedItem = menuItems.find((item) => item.id === menuItemId || item.menuItemId === menuItemId);
    setForm((current) => ({
      ...current,
      menuItemId,
      foodItemName: selectedItem?.name || ""
    }));
  };

  const chooseImages = async (event) => {
    const files = Array.from(event.target.files || []).slice(0, 4);
    const nextImages = await readImageFiles(files);
    setImages(nextImages);
    event.target.value = "";
  };

  const submit = async (event) => {
    event.preventDefault();
    if (menuItems.length && !form.menuItemId) {
      toast.error("Select the food item you are reviewing");
      return;
    }

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    images.forEach((image) => formData.append("images", image.file));

    try {
      await api.post("/reviews", formData);
      setForm((current) => ({ ...current, reviewText: "" }));
      setImages([]);
      toast.success("Review submitted");
      loadReviews();
    } catch (error) {
      setReviews((current) => [
        {
          ...form,
          id: `rev-${Date.now()}`,
          userName: profile.fullName,
          images: images.map((image) => image.preview),
          createdAt: new Date().toISOString()
        },
        ...current
      ]);
      setForm((current) => ({ ...current, reviewText: "" }));
      setImages([]);
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <PageTransition>
      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h1 className="text-2xl font-black text-slate-950">Reviews</h1>
          <form className="mt-5 grid gap-4" onSubmit={submit}>
            <select className="input" value={form.restaurantId} onChange={(event) => changeRestaurant(event.target.value)} required>
              {sourceRestaurants.map((restaurant) => (
                <option key={restaurant.id} value={restaurant.id}>
                  {restaurant.name}
                </option>
              ))}
            </select>
            <select className="input" value={form.menuItemId} onChange={(event) => changeMenuItem(event.target.value)} required={menuItems.length > 0} disabled={!menuItems.length}>
              {menuItems.length ? (
                menuItems.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))
              ) : (
                <option value="">Food item unavailable</option>
              )}
            </select>
            <EmojiRating label="Food" value={form.foodRating} onChange={(value) => setForm({ ...form, foodRating: value })} />
            <EmojiRating label="Service" value={form.serviceRating} onChange={(value) => setForm({ ...form, serviceRating: value })} />
            <textarea
              className="input min-h-28"
              placeholder="Review"
              value={form.reviewText}
              onChange={(event) => setForm({ ...form, reviewText: event.target.value })}
              required
            />
            <div>
              <label className="btn-secondary w-full cursor-pointer">
                <Camera size={18} /> Add Review Photos
                <input type="file" accept="image/*" multiple className="sr-only" onChange={chooseImages} />
              </label>
              {images.length > 0 && (
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {images.map((image, index) => (
                    <div key={image.preview} className="relative">
                      <img src={image.preview} alt="" className="h-20 w-full rounded-xl object-cover" />
                      <button
                        type="button"
                        className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-white"
                        onClick={() => setImages((current) => current.filter((_, imageIndex) => imageIndex !== index))}
                        aria-label="Remove photo"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button className="btn-primary">Submit Review</button>
          </form>
        </section>

        <section>
          <input className="input mb-4" placeholder="Filter by restaurant, food item, or review" value={search} onChange={(event) => setSearch(event.target.value)} />
          <div className="grid gap-4">
            {visibleReviews.length ? (
              visibleReviews.map((review) => {
                const restaurant = sourceRestaurants.find((entry) => entry.id === review.restaurantId);
                return (
                  <article key={review.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <SafeImage
                          src={restaurant?.logo || foodImage(restaurant?.name || "restaurant")}
                          fallback="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80"
                          alt=""
                          className="h-11 w-11 rounded-full object-cover"
                        />
                        <div>
                          <h3 className="font-black text-slate-950">{review.userName}</h3>
                          <p className="text-sm text-slate-500">{review.restaurantName || restaurant?.name}</p>
                          {review.foodItemName && <p className="text-xs font-black uppercase text-brand-600">{review.foodItemName}</p>}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl">{emojiRating(review.foodRating)}</p>
                        <p className="text-xs font-bold text-slate-500">{shortDate(review.createdAt)}</p>
                      </div>
                    </div>
                    <p className="mt-4 text-slate-700">{review.reviewText}</p>
                    {review.images?.length > 0 && (
                      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {review.images.map((image) => (
                          <SafeImage key={image} src={image} fallback={foodImage(review.foodItemName || "food")} alt="" className="h-24 w-full rounded-xl object-cover" />
                        ))}
                      </div>
                    )}
                  </article>
                );
              })
            ) : (
              <EmptyState title="No reviews yet" text="Delivered orders can be reviewed here." />
            )}
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
