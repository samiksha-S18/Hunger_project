import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../../utils/api";
import { shortDate } from "../../utils/format";
import EmptyState from "../../components/ui/EmptyState";

export default function SuperAdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");

  const load = () =>
    api
      .get("/superadmin/users", { params: { search } })
      .then(({ data }) => setUsers(data.users))
      .catch((error) => toast.error(getErrorMessage(error)));

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const remove = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    await api.delete(`/superadmin/users/${id}`);
    toast.success("User deleted");
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-black text-slate-950">Users</h1>
        <input className="input max-w-sm" placeholder="Search by name or email" value={search} onChange={(event) => setSearch(event.target.value)} />
      </div>
      {users.length ? (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-brand-50 text-brand-700">
              <tr>
                {["Name", "Email", "Phone", "Role", "Joined", "Actions"].map((head) => (
                  <th key={head} className="px-4 py-3 font-black">{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-bold">{user.name}</td>
                  <td className="px-4 py-3">{user.email}</td>
                  <td className="px-4 py-3">{user.phone}</td>
                  <td className="px-4 py-3">{user.role}</td>
                  <td className="px-4 py-3">{shortDate(user.createdAt)}</td>
                  <td className="px-4 py-3">
                    <button className="btn-danger px-3 py-2 text-xs" onClick={() => remove(user._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No users found" />
      )}
    </div>
  );
}
