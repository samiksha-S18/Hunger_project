import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../../utils/api";
import { currency, dateTime, statusLabel } from "../../utils/format";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";

const statuses = ["", "placed", "accepted", "preparing", "out_for_delivery", "delivered", "cancelled"];

export default function SuperAdminOrders() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("");

  const load = () =>
    api
      .get("/superadmin/orders", { params: { status } })
      .then(({ data }) => setOrders(data.orders))
      .catch((error) => toast.error(getErrorMessage(error)));

  useEffect(() => {
    load();
  }, [status]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-black text-slate-950">Orders</h1>
        <select className="input max-w-xs" value={status} onChange={(event) => setStatus(event.target.value)}>
          {statuses.map((item) => (
            <option key={item} value={item}>
              {item ? statusLabel(item) : "All statuses"}
            </option>
          ))}
        </select>
      </div>

      {orders.length ? (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-brand-50 text-brand-700">
              <tr>
                {["Order ID", "Customer", "Restaurant", "Items", "Total", "Status", "Date"].map((head) => (
                  <th key={head} className="px-4 py-3 font-black">{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-bold">#{order._id.slice(-6)}</td>
                  <td className="px-4 py-3">{order.userId?.name}</td>
                  <td className="px-4 py-3">{order.restaurantId?.name}</td>
                  <td className="px-4 py-3">{order.items.map((item) => `${item.quantity}x ${item.name}`).join(", ")}</td>
                  <td className="px-4 py-3 font-black">{currency(order.totalAmount)}</td>
                  <td className="px-4 py-3"><Badge value={order.orderStatus} /></td>
                  <td className="px-4 py-3">{dateTime(order.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No orders found" />
      )}
    </div>
  );
}
