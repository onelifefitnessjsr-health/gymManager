import StaffPageTitle from "@/components/sidebar/StaffPageTitle";
export const PAGE_HEADER_SELECT_CLASS =
  "staff-page-control font-medium border border-gray-200 focus:ring-2 focus:ring-blue-500";

export default function PageHeader({ title, subtitle, filterLabel, children }) {
  return (
    <header className="mb-5 sm:mb-6 flex flex-col sm:flex-row justify-between sm:items-center gap-3">
      <div>
        <StaffPageTitle>{title}</StaffPageTitle>
        <p className="text-gray-500 text-sm mt-1 hidden sm:block">{subtitle}</p>
      </div>
      <label className="flex flex-wrap items-center gap-2 shrink-0">
        <span className="text-xs font-medium text-gray-500">{filterLabel}</span>
        {children}
      </label>
    </header>
  );
}
