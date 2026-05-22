import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { IndianRupee, ShoppingBag, Store, Users } from "lucide-react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../../utils/api";
import { currency } from "../../utils/format";
import StatCard from "../../components/ui/StatCard";
import Spinner from "../../components/ui/Spinner";

export default function SuperAdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/superadmin/dashboard")
      .then(({ data }) => setData(data))
      .catch((error) => toast.error(getErrorMessage(error)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-black text-slate-950">Super Admin Dashboard</h1>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Users" value={data.stats.totalUsers} icon={Users} />
        <StatCard label="Total Restaurants" value={data.stats.totalRestaurants} icon={Store} tone="blue" />
        <StatCard label="Total Orders" value={data.stats.totalOrders} icon={ShoppingBag} tone="green" />
        <StatCard label="Total Revenue" value={currency(data.stats.totalRevenue)} icon={IndianRupee} tone="amber" />
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-black text-slate-950">New users per day</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <BarChart data={data.userChart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#7C3AED" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-black text-slate-950">Orders per day</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <LineChart data={data.orderChart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#7C3AED" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
