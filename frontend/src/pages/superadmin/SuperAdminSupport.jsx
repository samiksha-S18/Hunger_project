import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../../utils/api";
import { dateTime, statusLabel } from "../../utils/format";
import Badge from "../../components/ui/Badge";
import Modal from "../../components/ui/Modal";
import EmptyState from "../../components/ui/EmptyState";

export default function SuperAdminSupport() {
  const [tickets, setTickets] = useState([]);
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState(null);
  const [reply, setReply] = useState("");

  const load = () =>
    api
      .get("/superadmin/support", { params: { status } })
      .then(({ data }) => setTickets(data.tickets))
      .catch((error) => toast.error(getErrorMessage(error)));

  useEffect(() => {
    load();
  }, [status]);

  const submit = async () => {
    try {
      await api.put(`/support/${selected._id}/reply`, { adminReply: reply });
      toast.success("Reply sent");
      setSelected(null);
      setReply("");
      load();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-black text-slate-950">Support</h1>
        <select className="input max-w-xs" value={status} onChange={(event) => setStatus(event.target.value)}>
          {["", "open", "replied", "closed"].map((item) => (
            <option key={item} value={item}>
              {item ? statusLabel(item) : "All tickets"}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4">
        {tickets.length ? (
          tickets.map((ticket) => (
            <article key={ticket._id} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-black text-slate-950">{ticket.subject}</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {ticket.userId?.name} · {ticket.restaurantId?.name || "Platform"} · {dateTime(ticket.createdAt)}
                  </p>
                  <p className="mt-3 text-slate-700">{ticket.message}</p>
                  {ticket.adminReply && <p className="mt-3 rounded-lg bg-brand-50 p-3 text-sm font-semibold text-brand-700">{ticket.adminReply}</p>}
                </div>
                <div className="flex flex-col items-end gap-3">
                  <Badge value={ticket.status} />
                  <button className="btn-secondary" onClick={() => setSelected(ticket)}>
                    Reply
                  </button>
                </div>
              </div>
            </article>
          ))
        ) : (
          <EmptyState title="No support tickets" />
        )}
      </div>

      <Modal open={Boolean(selected)} title="Reply on Behalf" onClose={() => setSelected(null)}>
        <textarea className="input min-h-32" value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Reply" />
        <button className="btn-primary mt-3 w-full" onClick={submit}>
          Send Reply
        </button>
      </Modal>
    </div>
  );
}
