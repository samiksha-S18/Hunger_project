import { ToggleSwitch } from "../../components/common";
import { useNotifications } from "../../context/NotificationContext";
import { useUserStore } from "../../stores";
import { dateTime } from "../../utils/format";
import EmptyState from "../../components/ui/EmptyState";

const options = [
  ["orderUpdates", "Order Updates"],
  ["promotionalOffers", "Promotional Offers"],
  ["newRestaurants", "New Restaurants Near You"],
  ["reviewReminders", "Review Reminders"],
  ["reservationReminders", "Reservation Reminders"]
];

export default function NotificationsPage() {
  const notifications = useUserStore((state) => state.preferences.notifications);
  const updateNotification = useUserStore((state) => state.updateNotification);
  const liveNotifications = useNotifications();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-black text-slate-950">Notifications</h1>
        <p className="mt-1 text-sm text-slate-500">Order, reservation, and support updates appear here.</p>
      </div>
      <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-black text-slate-950">Live Updates</h2>
          <button className="btn-secondary px-3 py-2 text-xs" onClick={liveNotifications?.clearNotifications}>
            Clear
          </button>
        </div>
        <div className="mt-3 grid gap-3">
          {liveNotifications?.notifications?.length ? (
            liveNotifications.notifications.map((notification) => (
              <article key={notification.id} className="rounded-xl bg-slate-50 p-3">
                <p className="font-black text-slate-950">{notification.title}</p>
                <p className="mt-1 text-sm text-slate-600">{notification.message}</p>
                <p className="mt-1 text-xs font-bold text-slate-400">{dateTime(notification.createdAt)}</p>
              </article>
            ))
          ) : (
            <EmptyState title="No live notifications yet" text="Status popups will be saved here." />
          )}
        </div>
      </section>

      <h2 className="text-lg font-black text-slate-950">Preferences</h2>
      {options.map(([key, label]) => (
        <ToggleSwitch
          key={key}
          label={label}
          checked={Boolean(notifications[key])}
          onChange={(value) => updateNotification(key, value)}
        />
      ))}
    </div>
  );
}
