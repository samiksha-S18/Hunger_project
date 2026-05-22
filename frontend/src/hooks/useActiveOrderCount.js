import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useCartStore, useOrderStore } from "../stores";
import api from "../utils/api";

const terminalStatuses = new Set(["delivered", "cancelled"]);

const normalizeStatus = (order) =>
  String(order?.orderStatus || order?.status || "").toLowerCase();

const isActiveOrder = (order) => order && !terminalStatuses.has(normalizeStatus(order));

export default function useActiveOrderCount() {
  const { isAuthenticated } = useAuth();
  const activeOrderId = useCartStore((state) => state.activeOrderId);
  const activeOrderIds = useCartStore((state) => state.activeOrderIds || []);
  const replaceActiveOrderIds = useCartStore((state) => state.replaceActiveOrderIds);
  const storedOrders = useOrderStore((state) => state.orders);
  const [validatedIds, setValidatedIds] = useState(null);

  const knownIds = useMemo(
    () => [...new Set([...(activeOrderIds || []), activeOrderId].filter(Boolean).map(String))],
    [activeOrderId, activeOrderIds]
  );

  useEffect(() => {
    let alive = true;

    if (!isAuthenticated) {
      const activeLocalIds = knownIds.filter((id) => {
        const order = storedOrders.find((entry) => String(entry.id || entry._id) === String(id));
        return isActiveOrder(order);
      });
      replaceActiveOrderIds(activeLocalIds);
      setValidatedIds(activeLocalIds);
      return () => {
        alive = false;
      };
    }

    setValidatedIds([]);
    api
      .get("/orders/my")
      .then(({ data }) => {
        if (!alive) return;
        const backendActiveIds = (data.orders || [])
          .filter(isActiveOrder)
          .map((order) => String(order._id || order.id));
        const activeIds = knownIds.filter((id) => backendActiveIds.includes(id));
        setValidatedIds(activeIds);
        replaceActiveOrderIds(activeIds);
      })
      .catch(() => {
        if (!alive) return;
        const activeLocalIds = knownIds.filter((id) => {
          const order = storedOrders.find((entry) => String(entry.id || entry._id) === String(id));
          return isActiveOrder(order);
        });
        setValidatedIds(activeLocalIds);
        replaceActiveOrderIds(activeLocalIds);
      });

    return () => {
      alive = false;
    };
  }, [isAuthenticated, knownIds.join("|"), replaceActiveOrderIds, storedOrders]);

  return validatedIds?.length || 0;
}
