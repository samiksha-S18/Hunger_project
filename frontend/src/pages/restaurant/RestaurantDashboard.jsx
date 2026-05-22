import { useEffect, useState } from "react";
import { CalendarDays, IndianRupee, PackageCheck, PackageX, ReceiptText, Timer, Utensils } from "lucide-react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../../utils/api";
import { currency, emojiRating, shortDate } from "../../utils/format";
import StatCard from "../../components/ui/StatCard";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import SafeImage from "../../components/ui/SafeImage";
import { foodImage } from "../../utils/constants";

export default function RestaurantDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = () =>
    api
      .get("/admin/restaurant/dashboard")
      .then(({ data }) => setData(data))
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const removeReview = async (id) => {
    if (!window.confirm("Remove this review?")) return;
    await api.delete(`/reviews/${id}`);
    toast.success("Review removed");
    load();
  };

  if (loading) return <Spinner />;
  if (!data) return <EmptyState title="Restaurant profile missing" />;

  const sevenDayOrders = data.chart?.reduce((sum, day) => sum + day.orders, 0) || 0;
  const sevenDayRevenue = data.chart?.reduce((sum, day) => sum + day.revenue, 0) || 0;
  const averageDailyOrders = Math.round(sevenDayOrders / 7);
  const averageOrderValue = sevenDayOrders ? Math.round(sevenDayRevenue / sevenDayOrders) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-950">{data.restaurant.name}</h1>
        <p className="text-slate-500">{data.restaurant.address}</p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total Orders" value={data.stats.totalOrders} icon={ReceiptText} />
        <StatCard label="Today Orders" value={data.stats.totalOrdersToday} icon={CalendarDays} />
        <StatCard label="Accepted Orders" value={data.stats.acceptedOrders} icon={PackageCheck} tone="green" />
        <StatCard label="Cancelled Orders" value={data.stats.cancelledOrders} icon={PackageX} tone="red" />
        <StatCard label="Total Revenue" value={currency(data.stats.totalRevenue)} icon={IndianRupee} tone="blue" />
        <StatCard label="Pending Orders" value={data.stats.pendingOrders} icon={Timer} tone="amber" />
        <StatCard label="Reviews" value={data.stats.reviewsCount} icon={ReceiptText} tone="brand" />
        <StatCard label="Menu Items" value={data.stats.menuCount} icon={Utensils} tone="green" />
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["This Week", data.profitLoss?.week],
          ["This Month", data.profitLoss?.month],
          ["This Year", data.profitLoss?.year]
        ].map(([label, metric]) => (
          <article key={label} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-black uppercase text-slate-400">{label}</p>
            <p className={`mt-2 text-2xl font-black ${Number(metric?.profit || 0) >= 0 ? "text-emerald-600" : "text-red-600"}`}>
              {currency(metric?.profit || 0)}
            </p>
            <div className="mt-3 grid gap-1 text-sm font-semibold text-slate-600">
              <span>Revenue: {currency(metric?.revenue || 0)}</span>
              <span>Cancelled loss: {currency(metric?.cancelledLoss || 0)}</span>
              <span>Orders: {metric?.orders || 0}</span>
            </div>
          </article>
        ))}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Last 7 Days Orders" value={sevenDayOrders} icon={CalendarDays} tone="brand" />
        <StatCard label="Last 7 Days Revenue" value={currency(sevenDayRevenue)} icon={IndianRupee} tone="blue" />
        <StatCard label="Avg Daily Orders" value={averageDailyOrders} icon={ReceiptText} tone="green" />
        <StatCard label="Avg Order Value" value={currency(averageOrderValue)} icon={PackageCheck} tone="amber" />
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-xl font-black text-slate-950">Recent Reviews</h2>
        <div className="grid gap-3">
          {data.reviews?.length ? (
            data.reviews.map((review) => (
              <article key={review._id} className="flex flex-wrap items-start justify-between gap-4 rounded-lg bg-slate-50 p-4">
                <div>
                  <p className="font-black text-slate-950">
                    {emojiRating(review.foodRating)} {review.userId?.name || "Guest"}
                  </p>
                  {(review.foodItemName || review.menuItemId?.name) && (
                    <p className="mt-1 text-xs font-black uppercase text-brand-600">
                      {review.foodItemName || review.menuItemId?.name}
                    </p>
                  )}
                  <p className="mt-1 text-sm text-slate-600">{review.reviewText}</p>
                  <p className="mt-1 text-xs font-bold text-slate-400">{shortDate(review.createdAt)}</p>
                  {review.images?.length > 0 && (
                    <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {review.images.map((image) => (
                        <SafeImage
                          key={image}
                          src={image}
                          fallback={foodImage(review.foodItemName || review.menuItemId?.name || "food")}
                          alt=""
                          className="h-20 w-full rounded-lg object-cover"
                        />
                      ))}
                    </div>
                  )}
                </div>
                <button className="btn-danger" onClick={() => removeReview(review._id)}>
                  Remove Review
                </button>
              </article>
            ))
          ) : (
            <EmptyState title="No reviews yet" />
          )}
        </div>
      </section>
    </div>
  );
}
