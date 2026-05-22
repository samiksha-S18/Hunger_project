import { useCallback, useEffect, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { useAuth } from "../../context/AuthContext";
import api, { SOCKET_URL, getErrorMessage } from "../../utils/api";
import { useOrderStore } from "../../stores";
import { dateTime } from "../../utils/format";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import Modal from "../../components/ui/Modal";

const mapReservation = (reservation) => {
  const restaurant = reservation.restaurantId || {};
  return {
    id: reservation._id || reservation.id,
    _id: reservation._id || reservation.id,
    restaurantId: restaurant._id || reservation.restaurantId,
    restaurantName: restaurant.name || reservation.restaurantName || "Restaurant",
    date: reservation.date,
    time: reservation.time,
    guests: reservation.numberOfGuests || reservation.guests,
    specialRequest: reservation.specialRequest || "",
    status: reservation.status || "pending",
    messages: reservation.messages || []
  };
};

export default function ReservationsPage() {
  const { user } = useAuth();
  const location = useLocation();
  const fallbackReservations = useOrderStore((state) => state.reservations);
  const [reservations, setReservations] = useState([]);
  const [selected, setSelected] = useState(null);
  const [message, setMessage] = useState("");
  const [autoOpened, setAutoOpened] = useState(false);
  const visibleReservations = reservations.length ? reservations : fallbackReservations.map(mapReservation);

  const load = useCallback(
    () =>
    api
      .get("/reservations/my")
      .then(({ data }) => setReservations((data.reservations || []).map(mapReservation)))
        .catch(() => setReservations([])),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!user?._id) return undefined;
    const socket = io(SOCKET_URL, { transports: ["websocket", "polling"] });
    socket.emit("joinUser", user._id);

    const refreshSelected = (reservationId) => {
      if (!selected?.id || String(selected.id) !== String(reservationId)) return;
      api
        .get(`/reservations/${selected.id}/messages`)
        .then(({ data }) => setSelected(mapReservation(data.reservation)))
        .catch(() => {});
    };

    socket.on("reservationStatusUpdated", (payload) => {
      load();
      refreshSelected(payload.reservationId);
    });
    socket.on("reservationMessage", (payload) => {
      load();
      refreshSelected(payload.reservationId);
    });

    return () => socket.disconnect();
  }, [load, selected?.id, user?._id]);

  const openChat = async (reservation) => {
    setSelected(reservation);
    try {
      const { data } = await api.get(`/reservations/${reservation.id}/messages`);
      setSelected(mapReservation(data.reservation));
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  useEffect(() => {
    const openReservationId = location.state?.openReservationId;
    if (!openReservationId || autoOpened || !visibleReservations.length) return;
    const reservation = visibleReservations.find((entry) => String(entry.id) === String(openReservationId));
    if (!reservation) return;
    setAutoOpened(true);
    openChat(reservation);
  }, [autoOpened, location.state?.openReservationId, visibleReservations]);

  const sendMessage = async () => {
    const text = message.trim();
    if (!text || !selected) return;
    try {
      const { data } = await api.post(`/reservations/${selected.id}/messages`, { message: text });
      setSelected(mapReservation(data.reservation));
      setMessage("");
      load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (!visibleReservations.length) {
    return <EmptyState title="No reservations yet" text="Your table bookings will appear here." />;
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-black text-slate-950">Reservation History</h1>
      {visibleReservations.map((reservation) => (
        <article key={reservation.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="font-black text-slate-950">{reservation.restaurantName}</h3>
              <p className="mt-1 text-sm text-slate-500">
                {reservation.date} · {reservation.time} · {reservation.guests} guests
              </p>
              {reservation.specialRequest && (
                <p className="mt-2 text-sm font-semibold text-slate-600">{reservation.specialRequest}</p>
              )}
            </div>
            <Badge value={reservation.status}>{reservation.status}</Badge>
          </div>
          <button className="btn-primary mt-4" onClick={() => openChat(reservation)}>
            <MessageCircle size={17} /> Chat with Restaurant
          </button>
        </article>
      ))}

      <Modal open={Boolean(selected)} title={`Chat: ${selected?.restaurantName || ""}`} onClose={() => setSelected(null)}>
        <div className="max-h-80 space-y-3 overflow-y-auto rounded-lg bg-slate-50 p-3">
          {selected?.messages?.length ? (
            selected.messages.map((entry) => (
              <div key={entry._id || `${entry.sender}-${entry.createdAt}`} className={`flex ${entry.sender === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[82%] rounded-lg px-3 py-2 text-sm font-semibold ${entry.sender === "user" ? "bg-brand-600 text-white" : "bg-white text-slate-700"}`}>
                  <p>{entry.message}</p>
                  <p className={`mt-1 text-[10px] ${entry.sender === "user" ? "text-white/70" : "text-slate-400"}`}>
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
            placeholder="Type message"
          />
          <button className="btn-primary shrink-0" onClick={sendMessage} aria-label="Send reservation message">
            <Send size={17} />
          </button>
        </div>
      </Modal>
    </div>
  );
}
