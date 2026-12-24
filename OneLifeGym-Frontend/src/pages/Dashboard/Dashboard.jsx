import "./Dashboard.css";
import { useUser } from "@/app/context/useUser";
import DashboardNavigation from "./components/DashboardNavigation";
import SubscriptionOverview from "./components/SubscriptionOverview";
import ManagerOnboarding from "./components/ManagerOnboarding";
import ManagerRecentMembers from "./components/ManagerRecentMembers";
import MonthlyOverview from "./components/MonthlyOverview";
import MembersSection from "./components/MembersSection";

export default function Dashboard() {
  const { user } = useUser();

  return (
    <div className="dashboard-page min-h-screen px-3 sm:px-5 pt-0 pb-0 min-w-0">
      <DashboardNavigation gymName={user?.gym_name} />
      {user.role === "admin" && <MonthlyOverview />}
      <SubscriptionOverview />
      {user.role === "admin" ? <MembersSection /> : (
        <>
          <ManagerOnboarding />
          <ManagerRecentMembers />
        </>
      )}
    </div>
  );
}
