import PageHeader, { PAGE_HEADER_SELECT_CLASS } from "@/components/ui/PageHeader";

export default function BirthdayHeader({ filter, onFilterChange }) {
  return (
    <PageHeader
        title="Birthdays"
        subtitle="Track and celebrate member birthdays"
        filterLabel="Filter"
    >
        <select
            value={filter}
            onChange={(e) => onFilterChange(e.target.value)}
            className={PAGE_HEADER_SELECT_CLASS}
        >
            <option value="active" className="text-sm">Active Members Only</option>
            <option value="all" className="text-sm">Show All Members</option>
        </select>
    </PageHeader>
  );
}
