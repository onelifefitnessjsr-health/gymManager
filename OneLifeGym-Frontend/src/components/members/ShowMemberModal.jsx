import { useEffect, useId, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CreditCard, Pencil, UserRound, X } from 'lucide-react';
import { assetUrl } from '@/api/client';
import { getMember } from '@/api/members';
import { useUser } from '@/app/context/useUser';
import { refreshMemberData } from '@/api/memberCache';
import SubscriptionPanel from '@/components/subscriptions/SubscriptionPanel';
import EditMemberModal from './EditMemberModal';
import MemberDetailsPanel from './MemberDetailsPanel';

const tabs = [
  { key: 'details', label: 'Member Details', icon: <UserRound size={18}/> },
  { key: 'subscriptions', label: 'Subscriptions', icon: <CreditCard size={18}/> },
];

function MemberDialog({ member, onClose }) {
  const id = useId();
  const dialog = useRef(null);
  const [tab, setTab] = useState('details');
  const [editing, setEditing] = useState(false);
  const client = useQueryClient();
  const { scope } = useUser();
  const queryKey = ['member-details', member._id, scope];
  const { data: details, isError, refetch } = useQuery({
    queryKey,
    queryFn: async () => (await getMember(member._id)).member,
    staleTime: 30_000, gcTime: 90_000,
  });
  const profile = details ?? member;

  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);

  function moveTab(event) {
    const { key } = event;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) return;
    event.preventDefault();
    let target = tab === 'details' ? 'subscriptions' : 'details';
    if (key === 'Home') target = 'details';
    if (key === 'End') target = 'subscriptions';
    setTab(target);
    document.getElementById(id + target).focus();
  }

  function saveProfile(updated) {
    client.setQueryData(queryKey, updated);
    refreshMemberData(client, { profileOnly: true });
  }

  return (
    <dialog
      ref={dialog}
      aria-label={profile.name}
      onCancel={event => {
        if (event.target !== dialog.current) return;
        event.preventDefault();
        onClose();
      }}
      className="m-auto w-[calc(100%-1.5rem)] max-w-3xl overflow-hidden rounded-2xl bg-(--panel) text-gray-900 shadow-xl border border-(--edge)"
    >
      <div className="flex h-[min(36rem,90dvh)] flex-col sm:h-[min(27rem,90dvh)]">
        <header className="flex shrink-0 items-center gap-2 border-b border-gray-200 px-3 sm:gap-6 sm:px-6">
          <div role="tablist" aria-label="Member information" className="grid flex-1 grid-cols-2" onKeyDown={moveTab}>
            {tabs.map(({ key, label, icon }) => (
              <button
                type="button" key={key} id={id + key} role="tab"
                aria-selected={tab === key} aria-controls={id + key + '-panel'}
                tabIndex={tab === key ? 0 : -1} onClick={() => setTab(key)}
                className="flex cursor-pointer items-center justify-center gap-2 border-b-[3px] border-transparent py-4 text-xs font-semibold text-gray-500 hover:text-(--accent) focus-visible:outline-offset-[-4px] aria-selected:border-(--accent) aria-selected:text-(--accent) sm:text-base"
              >
                <span aria-hidden="true" className="hidden sm:block">{icon}</span>{label}
              </button>
            ))}
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="cursor-pointer rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-(--accent)">
            <X size={20}/>
          </button>
        </header>

        <div className="custom-scrollbar flex max-h-[32%] shrink-0 items-start gap-3 overflow-y-auto p-4 sm:gap-4 sm:px-6">
          {profile.image ? (
            <img src={assetUrl(profile.image)} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover sm:h-16 sm:w-16"/>
          ) : (
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gray-100 text-gray-500 sm:h-16 sm:w-16">
              <UserRound size={26} aria-hidden="true"/>
            </div>
          )}
          <div className="min-w-0 flex-1 sm:pt-2">
            <h2 className="text-base font-bold [overflow-wrap:anywhere] sm:text-xl">{profile.name}</h2>
            <p className="truncate text-sm text-gray-600"><strong>Member ID</strong> {profile.serial_no || profile.roll_no || '—'}</p>
          </div>
          {tab === 'details' && details && !isError && (
            <button type="button" onClick={() => setEditing(true)}
              className="mt-1 flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm font-semibold hover:bg-gray-50 sm:mt-3">
              <Pencil size={14} aria-hidden="true" className="hidden sm:block"/> Edit
            </button>
          )}
        </div>

        <section role="tabpanel" id={id + 'details-panel'} aria-labelledby={id + 'details'}
          hidden={tab !== 'details'} tabIndex={0} className="custom-scrollbar flex-1 overflow-y-auto border-t border-gray-100">
          {isError ? (
            <p role="alert" className="p-6 text-sm">Could not load member details. <button onClick={() => refetch()} className="underline">Retry</button></p>
          ) : details ? <MemberDetailsPanel member={details}/> : <p role="status" className="p-6 text-sm">Loading member details…</p>}
        </section>
        <section role="tabpanel" id={id + 'subscriptions-panel'} aria-labelledby={id + 'subscriptions'}
          hidden={tab !== 'subscriptions'} tabIndex={0} className="custom-scrollbar flex-1 overflow-y-auto">
          <SubscriptionPanel active={tab === 'subscriptions'} member={profile}/>
        </section>
      </div>
      {editing && <EditMemberModal isOpen member={details} onClose={() => setEditing(false)} onSave={saveProfile}
        onUnavailable={() => { setEditing(false); refetch(); }}/>}
    </dialog>
  );
}

export default function ShowMemberModal({ isOpen, member, ...props }) {
  return isOpen && member ? <MemberDialog key={member._id} member={member} {...props}/> : null;
}
