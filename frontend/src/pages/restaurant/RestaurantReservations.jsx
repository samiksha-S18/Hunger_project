import { useCallback, useEffect, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import api, { SOCKET_URL, getErrorMessage } from "../../utils/api";
import { dateTime } from "../../utils/format";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import Modal from "../../components/ui/Modal";
import Spinner from "../../components/ui/Spinner";

const statusActions = [
  ["confirmed", "Accept", "btn-primary"],
  ["cancelled", "Decline", "btn-danger"]
];

export default function RestaurantReservations() {
  const [reservations, setReservations] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState("");

  const load = useCallback(
    () =>
    api
      .get("/admin/restaurant/reservations")
      .then(({ data }) => {
        setReservations(data.reservations || []);
        setRestaurant(data.restaurant || null);
      })
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!restaurant?._id) return undefined;
    const socket = io(SOCKET_URL, { transports: ["websocket", "polling"] });
    socket.emit("joinRestaurant", restaurant._id);

    const refreshSelected = (reservationId) => {
      if (!selected?._id || String(selected._id) !== String(reservationId)) return;
      api
        .get(`/reservations/${selected._id}/messages`)
        .then(({ data }) => setSelected(data.reservation))
        .catch(() => {});
    };

    socket.on("reservationCreated", () => {
      toast.success("New reservation received");
      load();
    });
    socket.on("reservationStatusUpdated", (payload) => {
      load();
      refreshSelected(payload.reservationId);
    });
    socket.on("reservationMessage", (payload) => {
      load();
      refreshSelected(payload.reservationId);
    });

    return () => socket.disconnect();
  }, [load, restaurant?._id, selected?._id]);

  const updateStatus = async (reservation, status) => {
    try {
      await api.put(`/reservations/${reservation._id}/status`, { status });
      toast.success(status === "confirmed" ? "Reservation accepted" : "Reservation declined");
      load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const openChat = async (reservation) => {
    setSelected(reservation);
    try {
      const { data } = await api.get(`/reservations/${reservation._id}/messages`);
      setSelected(data.reservation);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const sendMessage = async () => {
    const text = message.trim();
    if (!text || !selected) return;
    try {
      const { data } = await api.post(`/reservations/${selected._id}/messages`, { message: text });
      setSelected(data.reservation);
      setMessage("");
      load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-black uppercase text-brand-600">{restaurant?.name || "Restaurant"}</p>
        <h1 className="text-3xl font-black text-slate-950">Reservations</h1>
      </div>
      <div className="grid gap-4">
        {reservations.length ? (
          reservations.map((reservation) => (
            <article key={reservation._id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-slate-400">#{reservation._id}</p>
                  <h2 className="mt-1 font-black text-slate-950">{reservation.userId?.name || "Customer"}</h2>
                  <p className="mt-2 text-sm text-slate-600">
                    {reservation.date} · {reservation.time} · {reservation.numberOfGuests} guests
                  </p>
                  {reservation.specialRequest && (
                    <p className="mt-2 rounded-lg bg-slate-50 p-3 text-sm font-semibold text-slate-700">
                      {reservation.specialRequest}
                    </p>
                  )}
                </div>
                <Badge value={reservation.status}>{reservation.status}</Badge>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                {reservation.status === "pending" &&
                  statusActions.map(([status, label, className]) => (
                    <button key={status} className={className} onClick={() => updateStatus(reservation, status)}>
                      {label}
                    </button>
                  ))}
                <button className="btn-secondary" onClick={() => openChat(reservation)}>
                  <MessageCircle size={17} /> Chat
                </button>
              </div>
            </article>
          ))
        ) : (
          <EmptyState title="No reservations yet" />
        )}
      </div>

      <Modal open={Boolean(selected)} title="Reservation Chat" onClose={() => setSelected(null)}>
        <div className="max-h-80 space-y-3 overflow-y-auto rounded-lg bg-slate-50 p-3">
          {selected?.messages?.length ? (
            selected.messages.map((entry) => (
              <div key={entry._id || `${entry.sender}-${entry.createdAt}`} className={`flex ${entry.sender === "admin" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[82%] rounded-lg px-3 py-2 text-sm font-semibold ${entry.sender === "admin" ? "bg-brand-600 text-white" : "bg-white text-slate-700"}`}>
                  <p>{entry.message}</p>
                  <p className={`mt-1 text-[10px] ${entry.sender === "admin" ? "text-white/70" : "text-slate-400"}`}>
                    {dateTime(entry.createdAt)}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm font-semibold text-slate-500">No messages yet.</p>
          )}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            className="input"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") sendMessage();
            }}
            placeholder="Reply to customer"
          />
          <button className="btn-primary shrink-0" onClick={sendMessage} aria-label="Send reservation reply">
            <Send size={17} />
          </button>
        </div>
      </Modal>
    </div>
  );
}
