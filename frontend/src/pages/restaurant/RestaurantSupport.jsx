import { useCallback, useEffect, useMemo, useState } from "react";
import { MessageCircle, Phone, Send } from "lucide-react";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import api, { SOCKET_URL, getErrorMessage } from "../../utils/api";
import { dateTime } from "../../utils/format";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";

export default function RestaurantSupport() {
  const [tickets, setTickets] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState("");

  const load = useCallback(
    () =>
      api
        .get("/support/all")
        .then(({ data }) => {
          const nextTickets = data.tickets || [];
          setTickets(nextTickets);
          setSelectedId((current) =>
            current && nextTickets.some((ticket) => ticket._id === current)
              ? current
              : nextTickets[0]?._id || null
          );
        })
        .catch((error) => toast.error(getErrorMessage(error))),
    []
  );

  useEffect(() => {
    load();
    api
      .get("/admin/restaurant/dashboard")
      .then(({ data }) => setRestaurant(data.restaurant))
      .catch(() => {});
  }, [load]);

  const openChat = useCallback(async (ticketId) => {
    if (!ticketId) {
      setSelected(null);
      return;
    }
    try {
      const { data } = await api.get(`/support/${ticketId}/messages`);
      setSelected(data.ticket);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }, []);

  useEffect(() => {
    if (selectedId) openChat(selectedId);
  }, [openChat, selectedId]);

  useEffect(() => {
    if (!restaurant?._id) return undefined;
    const socket = io(SOCKET_URL, { transports: ["websocket", "polling"] });
    socket.emit("joinRestaurant", restaurant._id);
    socket.on("supportTicketCreated", () => {
      toast.success("New support message");
      load();
    });
    socket.on("supportMessage", (payload) => {
      load();
      if (selectedId && String(payload.ticketId) === String(selectedId)) {
        openChat(selectedId);
      }
    });
    return () => socket.disconnect();
  }, [load, openChat, restaurant?._id, selectedId]);

  const selectedTicket = useMemo(
    () => tickets.find((ticket) => ticket._id === selectedId) || tickets[0],
    [selectedId, tickets]
  );

  const submit = async () => {
    const message = reply.trim();
    if (!message || !selected) return;
    try {
      const { data } = await api.post(`/support/${selected._id}/messages`, { message });
      toast.success("Reply sent");
      setSelected(data.ticket);
      setReply("");
      load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-black uppercase text-brand-600">{restaurant?.name || "Restaurant inbox"}</p>
        <h1 className="text-3xl font-black text-slate-950">Support</h1>
      </div>

      {tickets.length ? (
        <section className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-3">
            {tickets.map((ticket) => {
              const isSelected = selectedTicket?._id === ticket._id;
              return (
                <article
                  key={ticket._id}
                  className={`rounded-lg border bg-white p-4 shadow-sm transition ${
                    isSelected ? "border-brand-400 ring-2 ring-brand-100" : "border-slate-200"
                  }`}
                >
                  <button className="w-full text-left" onClick={() => setSelectedId(ticket._id)}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h2 className="truncate font-black text-slate-950">{ticket.subject}</h2>
                        <p className="mt-1 text-sm text-slate-500">{ticket.userId?.name} · {dateTime(ticket.createdAt)}</p>
                        <p className="mt-3 line-clamp-2 text-sm text-slate-700">{ticket.messages?.at(-1)?.message || ticket.message}</p>
                      </div>
                      <Badge value={ticket.status}>{ticket.status}</Badge>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>

          <aside className="h-max rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            {selected ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-black uppercase text-brand-600">Customer chat</p>
                    <h2 className="mt-1 text-2xl font-black text-slate-950">{selected.subject}</h2>
                    <p className="mt-1 text-sm font-semibold text-slate-500">{selected.userId?.name || "Customer"}</p>
                  </div>
                  <Badge value={selected.status}>{selected.status}</Badge>
                </div>

                <div className="flex flex-wrap gap-2 text-sm font-semibold text-slate-600">
                  {selected.userId?.phone && (
                    <a className="btn-secondary px-3 py-2" href={`tel:${selected.userId.phone}`}>
                      <Phone size={16} /> Call Customer
                    </a>
                  )}
                  <span className="inline-flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-brand-700">
                    <MessageCircle size={16} /> {selected.restaurantId?.name || restaurant?.name}
                  </span>
                </div>

                <div className="max-h-[420px] space-y-3 overflow-y-auto rounded-lg bg-slate-50 p-3">
                  {selected.messages?.length ? (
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

                <div className="flex gap-2">
                  <input
                    className="input"
                    value={reply}
                    onChange={(event) => setReply(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") submit();
                    }}
                    placeholder="Reply"
                  />
                  <button className="btn-primary shrink-0" onClick={submit} aria-label="Send reply">
                    <Send size={17} />
                  </button>
                </div>
              </div>
            ) : (
              <EmptyState title="Select a support chat" />
            )}
          </aside>
        </section>
      ) : (
        <EmptyState title="No support tickets" text="Messages from users will appear here in real time." />
      )}
    </div>
  );
}
