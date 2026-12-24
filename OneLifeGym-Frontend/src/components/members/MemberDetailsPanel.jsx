import { gymTimeLabels } from '@/config/member.config';
import { formatDate } from '@/utils/dates';

export default function MemberDetailsPanel({ member }) {
  const fields = [
    ['Mobile number', member.phone_number],
    ['Email', member.email],
    ['Date of birth', formatDate(member.dob)],
    ['Gender', member.gender],
    ['Gym time', gymTimeLabels[member.gym_time]],
    ['Address', member.address],
  ];

  return (
    <dl className="grid grid-cols-1 gap-x-8 gap-y-5 px-4 py-5 sm:grid-cols-2 sm:px-6">
      {fields.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs font-bold uppercase tracking-wide text-gray-500">{label}</dt>
          <dd className="mt-1 text-sm font-medium [overflow-wrap:anywhere] sm:text-base">{value || '—'}</dd>
        </div>
      ))}
    </dl>
  );
}
