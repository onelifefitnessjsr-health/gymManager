const filters = {
  active: "Active Members",
  inactive: "Inactive Members",
  all: "Total Members",
};

export default function MembersCounter({ filter, count }) {
  return (
    <p className="staff-page-count members-count">
      <span className="hidden md:inline">{filters[filter] || filters.all}</span>
      <strong>{count}</strong>
      <span className="md:hidden">{count === 1 ? 'member' : 'members'}</span>
    </p>
  );
}
