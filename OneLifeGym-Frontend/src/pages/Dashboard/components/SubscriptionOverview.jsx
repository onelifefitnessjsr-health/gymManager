import { useState } from "react";
import { useExpiredSubscriptions, useExpiringSoonSubscriptions } from "../hooks/useDashboardData";
import ExpiredSubscriptionsCard from "./ExpiredSubscriptionsCard";
import ExpiringSoonCard from "./ExpiringSoonCard";
import SubscriptionListModal from "./SubscriptionListModal";

export default function SubscriptionOverview() {
  const [openList, setOpenList] = useState(null);
  const expired = useExpiredSubscriptions();
  const expiring = useExpiringSoonSubscriptions();

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">
        <ExpiredSubscriptionsCard query={expired} onShowAll={() => setOpenList("expired")} />
        <ExpiringSoonCard query={expiring} onShowAll={() => setOpenList("expiring")} />
      </div>
      {openList && (
        <SubscriptionListModal
          expired={openList === "expired"}
          members={openList === "expired" ? expired.data : expiring.data}
          onClose={() => setOpenList(null)}
        />
      )}
    </>
  );
}
