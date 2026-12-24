const filters = {
  active: "Active Members",
  inactive: "Inactive Members",
  all: "Total Members",
};

export default function MembersCounter({ filter, count }) {
  return (
    <p className="staff-page-count">
      {filters[filter] || filters.all} <strong>{count}</strong>
    </p>
  );
}
