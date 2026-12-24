import { useUser } from '@/app/context/useUser';
import ShowMemberModal from '@/components/members/ShowMemberModal';
import SheetModal from '@/components/ui/SheetModal';
import { formatDate } from '@/utils/dates';
import MemberAvatar from '@/components/members/MemberAvatar';

export default function ExpiryDetails({ member, onClose }) {
  const { user } = useUser();
  if (!member) return null;
  if (user.role === 'admin') return <ShowMemberModal isOpen member={member} onClose={onClose}/>;
  const sub = member.subscriptions[0];
  return (
    <SheetModal title="Membership" onClose={onClose} zIndexClassName="z-[1004]">
      <div className="space-y-4 overflow-y-auto p-5 text-center [overflow-wrap:anywhere]">
        <div className="flex justify-center"><MemberAvatar large name={member.name} image={member.image}/></div>
        <h3 className="text-xl font-semibold">{member.name}</h3>
        {sub ? <div className="rounded-xl bg-zinc-100 p-4">
          <p className="font-bold">{sub.plan}</p>
          <p className="my-2 text-sm">{formatDate(sub.start_date)} – {formatDate(sub.end_date)}</p>
          <span className="text-sm font-semibold">{sub.status === 'Active' && (member.days_left ?? sub.days_left - 1) <= 10 ? 'Expiring soon' : sub.status}</span>
        </div> : <p>No subscription</p>}
      </div>
    </SheetModal>
  );
}
