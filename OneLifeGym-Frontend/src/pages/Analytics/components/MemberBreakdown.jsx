import { useMemberOverview } from '@/api/members';
import { gymTimeLabels } from '@/config/member.config';
import AgeDistribution from './AgeDistribution';
import BirthdayCard from './BirthdayCard';

function Counts({ title, counts, labels }) {
  return (
    <section className="analytics-card rounded-xl border border-(--edge) p-4">
      <h3 className="mb-2 text-sm font-bold sm:text-base">{title}</h3>
      <dl className="divide-y divide-(--edge) text-[13px] sm:text-sm [&_dt]:font-medium">
        {Object.entries(labels).map(([key, label]) => (
          <div key={key} className="flex items-center justify-between gap-3 py-1.5">
            <dt className="text-(--muted)">{label}</dt>
            <dd className="min-w-8 rounded-md bg-(--analytics-inset) px-2 py-0.5 text-center font-semibold tabular-nums">{counts[key] ?? 0}</dd>
          </div>
        ))}
        {counts.unknown > 0 && (
          <div className="flex justify-between gap-3 pt-2 text-xs text-(--muted)">
            <dt>Not recorded</dt><dd>{counts.unknown}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}

export default function MemberBreakdown() {
  const { data, isPending, isError, refetch } = useMemberOverview();
  const stats = isError ? null : data?.stats;
  const genders = { Male: 'Male', Female: 'Female' };
  if (stats?.gender.Couple) genders.Couple = 'Couple';
  if (stats?.gender.Other) genders.Other = 'Other';
  if (stats?.gender['Prefer not to say']) genders['Prefer not to say'] = 'Prefer not to say';

  return (
    <section className="my-6 sm:my-8" aria-labelledby="member-heading">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="member-heading" className="text-xl font-bold">Members</h2>
        {stats && <p className="text-sm text-(--muted)">{stats.total} total {stats.total === 1 ? 'member' : 'members'}</p>}
      </div>
      {isPending && <p role="status" className="text-sm">Loading members…</p>}
      {isError && <p role="alert" className="text-sm text-red-700">
        Could not load member counts. <button className="underline" onClick={() => refetch()}>Retry</button>
      </p>}
      {stats && <>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <Counts title="Gender" counts={stats.gender} labels={genders}/>
          <Counts title="Preferred gym time" counts={stats.gymTime} labels={gymTimeLabels}/>
          <AgeDistribution ages={stats.ages}/>
        </div>
        <BirthdayCard members={data.birthdayMembers}/>
      </>}
    </section>
  );
}
