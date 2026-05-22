import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../../utils/api";
import { emojiRating, shortDate } from "../../utils/format";
import { foodImage } from "../../utils/constants";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import SafeImage from "../../components/ui/SafeImage";

export default function SuperAdminReviews() {
  const [reviews, setReviews] = useState([]);

  const load = () =>
    api
      .get("/superadmin/reviews")
      .then(({ data }) => setReviews(data.reviews || []))
      .catch((error) => toast.error(getErrorMessage(error)));

  useEffect(() => {
    load();
  }, []);

  const hide = async (review) => {
    if (!window.confirm("Hide this review from user panel?")) return;
    await api.delete(`/superadmin/reviews/${review._id}`);
    toast.success("Review hidden");
    load();
  };

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-black text-slate-950">Reviews</h1>
      {reviews.length ? (
        <div className="grid gap-4">
          {reviews.map((review) => (
            <article key={review._id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-2xl">{emojiRating(review.foodRating)}</p>
                  <h2 className="mt-1 font-black text-slate-950">{review.restaurantId?.name || "Restaurant"}</h2>
                  <p className="text-sm font-semibold text-slate-500">
                    {review.userId?.name || "User"} - {shortDate(review.createdAt)}
                  </p>
                  {(review.foodItemName || review.menuItemId?.name) && (
                    <p className="mt-2 text-xs font-black uppercase text-brand-600">
                      {review.foodItemName || review.menuItemId?.name}
                    </p>
                  )}
                  <p className="mt-3 text-slate-700">{review.reviewText}</p>
                  {review.images?.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {review.images.map((image) => (
                        <SafeImage
                          key={image}
                          src={image}
                          fallback={foodImage(review.foodItemName || review.menuItemId?.name || "food")}
                          alt=""
                          className="h-24 w-full rounded-lg object-cover"
                        />
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex flex-col items-end gap-3">
                  <Badge value={review.isVisible ? "confirmed" : "cancelled"}>
                    {review.isVisible ? "Visible" : "Hidden"}
                  </Badge>
                  {review.isVisible && (
                    <button className="btn-danger" onClick={() => hide(review)}>
                      Hide
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="No reviews found" />
      )}
    </div>
  );
}
