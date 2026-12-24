// Loads every subscription of the logged-in member, newest first.
import { useEffect, useState } from "react";
import { getMemberOwnSubscriptions } from "@/api/memberPortal";

export function useMemberSubscriptions(user) {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSubs = async () => {
      if (!user) return;
      try {
        setLoading(true);
        setError(null);
        const data = await getMemberOwnSubscriptions();
        const subs = Array.isArray(data.subscriptions) ? data.subscriptions : [];
        subs.sort((a, b) => new Date(b.start_date) - new Date(a.start_date));
        setSubscriptions(subs);
      } catch (err) {

        setError(err.response ? `Failed to load: ${err.response.status}` : err.message || 'Failed to load subscriptions');
      } finally {
        setLoading(false);
      }
    };
    fetchSubs();
  }, [user]);

  return { subscriptions, loading, error };
}
