import { Link, useOutletContext } from 'react-router-dom';

export default function ManagerOnboarding() {
  const { openAddMember } = useOutletContext();
  return (
    <div className="flex flex-wrap gap-3 pb-6 text-sm font-semibold">
      <button className="staff-primary px-6 py-3" onClick={openAddMember}>Add member</button>
      <Link className="staff-secondary px-6 py-3" to="/manager/approval-requests">Approval requests</Link>
    </div>
  );
}
