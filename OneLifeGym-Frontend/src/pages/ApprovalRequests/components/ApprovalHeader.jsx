import StaffPageTitle from "@/components/sidebar/StaffPageTitle";
export default function ApprovalHeader({ count }) {
  return (
    <header className="mb-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StaffPageTitle compact>Approval Requests</StaffPageTitle>
        <p className="staff-page-count">Pending <strong>{count}</strong></p>
      </div>
      <p className="text-sm text-gray-500 mt-1">Tap a request to view full details</p>
    </header>
  );
}
