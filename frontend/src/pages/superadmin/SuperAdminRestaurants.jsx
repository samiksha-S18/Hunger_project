import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import api, { getErrorMessage } from "../../utils/api";
import Badge from "../../components/ui/Badge";
import EmptyState from "../../components/ui/EmptyState";

export default function SuperAdminRestaurants() {
  const [restaurants, setRestaurants] = useState([]);

  const load = () =>
    api
      .get("/superadmin/restaurants")
      .then(({ data }) => setRestaurants(data.restaurants))
      .catch((error) => toast.error(getErrorMessage(error)));

  useEffect(() => {
    load();
  }, []);

  const approve = async (restaurant, isApproved) => {
    await api.put(`/superadmin/restaurants/${restaurant._id}/approve`, { isApproved });
    toast.success(isApproved ? "Restaurant approved" : "Restaurant rejected");
    load();
  };

  const remove = async (restaurant) => {
    if (!window.confirm(`Delete ${restaurant.name}?`)) return;
    await api.delete(`/superadmin/restaurants/${restaurant._id}`);
    toast.success("Restaurant deleted");
    load();
  };

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-black text-slate-950">Restaurants</h1>
      {restaurants.length ? (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-brand-50 text-brand-700">
              <tr>
                {["Name", "Owner", "City", "Status", "Rating", "Actions"].map((head) => (
                  <th key={head} className="px-4 py-3 font-black">{head}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {restaurants.map((restaurant) => (
                <tr key={restaurant._id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-black">{restaurant.name}</td>
                  <td className="px-4 py-3">{restaurant.ownerId?.name}</td>
                  <td className="px-4 py-3">{restaurant.address}</td>
                  <td className="px-4 py-3">
                    <Badge value={restaurant.isApproved ? "confirmed" : "pending"}>{restaurant.isApproved ? "Approved" : "Pending"}</Badge>
                  </td>
                  <td className="px-4 py-3">{restaurant.rating}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button className="btn-primary px-3 py-2 text-xs" onClick={() => approve(restaurant, true)}>
                        Approve
                      </button>
                      <button className="btn-secondary px-3 py-2 text-xs" onClick={() => approve(restaurant, false)}>
                        Reject
                      </button>
                      <button className="btn-danger px-3 py-2 text-xs" onClick={() => remove(restaurant)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState title="No restaurants found" />
      )}
    </div>
  );
}
