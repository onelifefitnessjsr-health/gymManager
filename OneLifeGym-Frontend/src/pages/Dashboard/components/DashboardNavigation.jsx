import { useUser } from "@/app/context/useUser";
// Hidden per client request (notification bell kept for future use).
// import { useNavigate } from "react-router-dom";
// import { usePendingApprovals } from "../hooks/useDashboardData";
import DashboardHeader from "./DashboardHeader";

export default function DashboardNavigation({ gymName }) {
  const { user } = useUser();
  // const navigate = useNavigate();
  // const { data: pending = 0, isError, refetch } = usePendingApprovals();

  return (
    <>
      <DashboardHeader
        gymName={gymName}
        role={user.role}
        // pendingCount={pending}
        // onBellClick={() => navigate("/" + user.role + "/approval-requests")}
      />
      {/* Notification bell hidden per client request (kept for future use).
      {isError && (
        <p role="alert" className="mb-5 rounded-xl border border-red-200 bg-(--panel) p-4 text-sm text-red-700">
          Could not load the approval count. <button onClick={() => refetch()} className="underline">Retry</button>
        </p>
      )}
      */}
    </>
  );
}
