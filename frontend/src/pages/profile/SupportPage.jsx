import { useCallback, useEffect, useMemo, useState } from "react";
import { MessageCircle, Phone, Plus, Send } from "lucide-react";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { useAuth } from "../../context/AuthContext";
import api, { SOCKET_URL, getErrorMessage } from "../../utils/api";
import { mapRestaurant } from "../../utils/restaurantMapper";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";
import Modal from "../../components/ui/Modal";

export default function SupportPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    restaurantId: "",
    contactMode: "chat",
    subject: "",
    message: ""
  });

  const load = useCallback(
    () =>
      api
        .get("/support/my")
        .then(({ data }) => setTickets(data.tickets || []))
        .catch((error) => toast.error(getErrorMessage(error))),
    []
  );

  useEffect(() => {
    load();
    api
      .get("/restaurants")
      .then(({ data }) => setRestaurants((data.restaurants || []).map((restaurant) => mapRestaurant(restaurant))))
      .catch(() => setRestaurants([]));
  }, [load]);

  useEffect(() => {
    if (!user?._id) return undefined;
    const socket = io(SOCKET_URL, { transports: ["websocket", "polling"] });
    socket.emit("joinUser", user._id);
    socket.on("supportMessage", (payload) => {
      load();
      if (selected?._id && String(payload.ticketId) === String(selected._id)) {
        api
          .get(`/support/${selected._id}/messages`)
          .then(({ data }) => setSelected(data.ticket))
          .catch(() => {});
      }
    });
    return () => socket.disconnect();
  }, [load, selected?._id, user?._id]);

  const selectedRestaurant = useMemo(
    () => restaurants.find((restaurant) => restaurant.id === form.restaurantId),
    [form.restaurantId, restaurants]
  );

  const createTicket = async (event) => {
    event.preventDefault();
    try {
      const { data } = await api.post("/support", {
        restaurantId: form.restaurantId || undefined,
        subject: form.contactMode === "call" ? `Call request: ${form.subject}` : form.subject,
        message: form.contactMode === "call" ? `Please call me back. ${form.message}` : form.message
      });
      toast.success(form.contactMode === "call" ? "Call request sent" : "Support chat created");
      setForm({ restaurantId: "", contactMode: "chat", subject: "", message: "" });
      setOpen(false);
      setSelected(data.ticket);
      load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const openChat = async (ticket) => {
    setSelected(ticket);
    try {
      const { data } = await api.get(`/support/${ticket._id}/messages`);
      setSelected(data.ticket);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const sendReply = async () => {
    const message = reply.trim();
    if (!message || !selected) return;
    try {
      const { data } = await api.post(`/support/${selected._id}/messages`, { message });
      setSelected(data.ticket);
      setReply("");
      load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-slate-950">Customer Support</h1>
          <p className="mt-1 text-sm text-slate-500">Chat or call Hunger support and restaurants.</p>
        </div>
        <button className="btn-primary" onClick={() => setOpen(true)}>
          <Plus size={17} /> New Contact
        </button>
      </div>

      {tickets.length ? (
        <div className="grid gap-3">
          {tickets.map((ticket) => (
            <article key={ticket._id} className="rounded-lg border border-gray-100 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-black text-slate-950">{ticket.subject}</h2>
                  <p className="mt-1 text-sm text-slate-500">{ticket.restaurantId?.name || "Hunger support"}</p>
                  <p className="mt-3 text-slate-700">{ticket.message}</p>
                </div>
                <Badge value={ticket.status}>{ticket.status}</Badge>
              </div>
              <button className="btn-secondary mt-4" onClick={() => openChat(ticket)}>
                <MessageCircle size={17} /> Open Chat
              </button>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="No support chats yet" text="Create a chat or call request when you need help." />
      )}

      <Modal open={open} title="Contact Support" onClose={() => setOpen(false)}>
        <form className="grid gap-3" onSubmit={createTicket}>
          <div className="grid grid-cols-2 gap-2">
            {[
              ["chat", "Chat", MessageCircle],
              ["call", "Call", Phone]
            ].map(([value, label, Icon]) => (
              <button
                key={value}
                type="button"
                onClick={() => setForm({ ...form, contactMode: value })}
                className={`inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 font-black ${
                  form.contactMode === value ? "border-brand-600 bg-brand-50 text-brand-700" : "border-slate-200 text-slate-600"
                }`}
              >
                <Icon size={17} /> {label}
              </button>
            ))}
          </div>
          <select className="input" value={form.restaurantId} onChange={(event) => setForm({ ...form, restaurantId: event.target.value })}>
            <option value="">Hunger support</option>
            {restaurants.map((restaurant) => (
              <option key={restaurant.id} value={restaurant.id}>
                {restaurant.name}
              </option>
            ))}
          </select>
          {form.contactMode === "call" && selectedRestaurant?.phone && (
            <a className="btn-secondary justify-start" href={`tel:${selectedRestaurant.phone}`}>
              <Phone size={17} /> Call {selectedRestaurant.phone}
            </a>
          )}
          <input
            className="input"
            placeholder={form.contactMode === "call" ? "Call reason" : "Subject"}
            value={form.subject}
            onChange={(event) => setForm({ ...form, subject: event.target.value })}
            required
          />
          <textarea
            className="input min-h-28"
            placeholder={form.contactMode === "call" ? "Best time or details" : "Message"}
            value={form.message}
            onChange={(event) => setForm({ ...form, message: event.target.value })}
            required
          />
          <button className="btn-primary">
            {form.contactMode === "call" ? <Phone size={17} /> : <MessageCircle size={17} />}
            {form.contactMode === "call" ? "Request Call" : "Start Chat"}
          </button>
        </form>
      </Modal>

      <Modal open={Boolean(selected)} title={selected?.subject || "Support Chat"} onClose={() => setSelected(null)}>
        <div className="max-h-80 space-y-3 overflow-y-auto rounded-lg bg-slate-50 p-3">
          {selected?.messages?.length ? (
            selected.messages.map((entry) => (
              <div key={entry._id || `${entry.sender}-${entry.createdAt}`} className={`flex ${entry.sender === "user" ? "justify-end" : "justify-start"}`}>
                <p className={`max-w-[82%] rounded-lg px-3 py-2 text-sm font-semibold ${entry.sender === "user" ? "bg-brand-600 text-white" : "bg-white text-slate-700"}`}>
                  {entry.message}
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm font-semibold text-slate-500">No messages yet.</p>
          )}
        </div>
        <div className="mt-3 flex gap-2">
          <input
            className="input"
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") sendReply();
            }}
            placeholder="Type message"
          />
          <button className="btn-primary shrink-0" onClick={sendReply} aria-label="Send message">
            <Send size={17} />
          </button>
        </div>
      </Modal>
    </div>
  );
}
