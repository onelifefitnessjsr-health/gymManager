// Hidden per client request (kept for future use).
// import { Bell } from "lucide-react";
import MenuButton from "@/components/sidebar/MenuButton";
import gymConfig from "@/config/gym.config";

export default function DashboardHeader({ gymName, role /*, pendingCount, onBellClick */ }) {
  return (
    <div className="dashboard-header mb-4 flex items-center gap-1 sm:mb-6 sm:gap-3">
      <MenuButton/>
      <div className="flex min-w-0 flex-1 flex-col items-center gap-1 sm:flex-row sm:flex-wrap sm:items-end sm:gap-2">
        <h1 className="wrap-anywhere text-center text-[clamp(1.375rem,7vw,1.875rem)] leading-tight font-bold tracking-tight text-gray-700 sm:text-left sm:text-[44px] sm:leading-12 lg:text-5xl">
          {gymName || gymConfig.name}
        </h1>
        <span className="dashboard-badge px-2 py-1 text-[11px] leading-[12.5px] font-bold uppercase sm:mb-1 sm:px-2.5 sm:text-xs sm:leading-4">
          {role === "admin" ? "Admin Manager" : "Membership Manager"}
        </span>
      </div>
      {/* Keeps the mobile title centered while the notification bell is hidden. */}
      <div className="size-11 shrink-0 sm:hidden" aria-hidden="true"/>
      {/* Notification bell hidden per client request (kept for future use).
      <button onClick={onBellClick} className="relative grid size-11 shrink-0 place-items-center rounded-xl"
        title="Pending approval requests" aria-label="Pending approval requests">
        <Bell size={22} strokeWidth={1.9} className="max-sm:size-5" aria-hidden="true"/>
        {pendingCount > 0 && (
          <span className="absolute top-0 right-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] leading-none font-semibold text-white ring-2 ring-(--canvas)">
            {pendingCount > 99 ? "99+" : pendingCount}
          </span>
        )}
      </button>
      */}
    </div>
  );
}
