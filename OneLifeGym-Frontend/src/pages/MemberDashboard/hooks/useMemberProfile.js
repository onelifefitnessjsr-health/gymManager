// Loads the logged-in member's profile (user + current subscription).
import { useEffect, useState } from "react";
import { isRequestCanceled } from "@/api/client";
import { getMemberProfile } from "@/api/memberPortal";

export function useMemberProfile(user) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const userId = user?.userId;

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getMemberProfile(userId, { signal: controller.signal });
        if (!controller.signal.aborted) setProfile(data);
      } catch (err) {
        if (!controller.signal.aborted && !isRequestCanceled(err)) setError("Could not load profile.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    })();
    return () => controller.abort();
  }, [userId, user?.email]);

  return { profile, loading, error };
}
