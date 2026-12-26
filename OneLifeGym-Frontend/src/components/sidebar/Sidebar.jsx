import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
// ClipboardCheck hidden with Approval Requests below (kept for future use).
import { ChartNoAxesCombined, /* ClipboardCheck, */ Edit3, LayoutDashboard, Layers3, LogOut, PanelLeft, UserPlus, Users, Wallet, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useUser } from '@/app/context/useUser';
import gymConfig from '@/config/gym.config';
import CreateManagerDialog from './CreateManagerDialog';
import ChangeGymNameModal from './ChangeGymNameModal';
import MobileMenu from './MobileMenu';

const adminPages = [
  ['members', 'Members', <Users/>],
  ['plans', 'Plans', <Layers3/>],
  ['finance', 'Analytics', <ChartNoAxesCombined/>],
  ['expenses', 'Expenses', <Wallet/>],
  // Approval Requests hidden per client request (page code kept for future use).
  // ['approval-requests', 'Approval Requests', <ClipboardCheck/>],
];

const item = 'flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[15px] font-semibold leading-5 tracking-[-0.01em] transition-colors hover:bg-neutral-100 focus-visible:outline-offset-[-2px] group-data-[compact=true]:justify-center group-data-[compact=true]:px-0';
const action = item + ' text-(--muted) hover:text-(--foreground) focus-visible:text-(--foreground)';

export default function Sidebar({ desktop, expanded, onToggle, onNavigate }) {
  const { user, logoutUser } = useUser();
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState(null);
  const navigate = useNavigate();
  const admin = user.role === 'admin';
  const compact = desktop && !expanded;
  const ToggleIcon = desktop ? PanelLeft : X;
  const toggleLabel = !desktop ? 'Close menu' : compact ? 'Expand sidebar' : 'Collapse sidebar';
  const logoutLabel = loading ? 'Logging out…' : 'Logout';
  const gymName = user.gym_name || gymConfig.name;
  const pages = [
    ['dashboard', 'Dashboard', <LayoutDashboard/>],
    ...(admin ? adminPages : []),
  ];

  async function handleLogout() {
    setLoading(true);
    const signedOut = await logoutUser();
    setLoading(false);
    if (!signedOut) return;
    toast.success('Logged out successfully');
    navigate('/');
  }

  function openSettings(name) {
    if (!desktop) onToggle();
    setSettings(name);
  }

  const menu = (desktop || expanded) && (
    <div id="staff-menu" data-compact={compact} className="group flex h-full flex-col bg-(--panel)">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-(--edge) py-3 pr-3 pl-5 lg:py-4 group-data-[compact=true]:justify-center group-data-[compact=true]:px-0">
        {!compact && <h2 className="text-[15px] font-bold lg:text-base">Menu</h2>}
        <button type="button" onClick={onToggle} aria-expanded={desktop ? expanded : undefined}
          aria-label={toggleLabel} title={toggleLabel}
          className="grid size-11 place-items-center rounded-xl text-(--muted) hover:bg-(--control) hover:text-(--foreground)">
          <ToggleIcon size={21} strokeWidth={1.9} aria-hidden="true"/>
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain p-3 group-data-[compact=true]:[scrollbar-width:thin]">
        <nav aria-label="Staff navigation" className="space-y-1 [&_svg]:size-[18px] [&_svg]:stroke-[1.8]">
          {pages.map(([path, label, icon]) => (
            <NavLink key={path} to={'/' + user.role + '/' + path} className={action} onClick={onNavigate}
              title={compact ? label : undefined}>
              {icon}<span className={compact ? 'sr-only' : undefined}>{label}</span>
            </NavLink>
          ))}
        </nav>
        {admin && (
          <div className="mt-4 space-y-1 border-t border-(--edge) pt-4">
            {!compact && <h3 className="mb-2 px-3 text-[13px] font-semibold text-(--muted) lg:text-sm">Settings</h3>}
            <button type="button" className={action} onClick={() => openSettings('manager')} title={compact ? 'Create Manager' : undefined}>
              <UserPlus size={18} strokeWidth={1.8} aria-hidden="true"/><span className={compact ? 'sr-only' : undefined}>Create Manager</span>
            </button>
            <button type="button" className={action} onClick={() => openSettings('gym')} title={compact ? 'Change Gym Name' : undefined}>
              <Edit3 size={18} strokeWidth={1.8} aria-hidden="true"/><span className={compact ? 'sr-only' : undefined}>Change Gym Name</span>
            </button>
          </div>
        )}
        <div className="mt-auto pt-6 pb-[env(safe-area-inset-bottom)]">
          <div className="mb-2 flex items-center gap-2.5 border-t border-(--edge) px-2 pt-4 pb-2 group-data-[compact=true]:justify-center" title={compact ? user.name || gymName : undefined}>
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-100 text-sm font-bold uppercase">
              {(user.name || gymName).charAt(0)}
            </span>
            <div className="min-w-0 wrap-anywhere group-data-[compact=true]:sr-only">
              <p className="text-[13px] font-semibold">{user.name || gymName}</p>
              {user.name && <p className="text-xs text-(--muted)">{gymName}</p>}
              {user.email && <p className="mt-0.5 text-[11px] text-(--muted)">{user.email}</p>}
            </div>
          </div>
          <button className={item + ' text-red-700 disabled:opacity-60'} disabled={loading} onClick={handleLogout} title={compact ? logoutLabel : undefined}>
            <LogOut size={18} aria-hidden="true"/><span className={compact ? 'sr-only' : undefined}>{logoutLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {menu && (desktop
        ? <aside className={'sticky top-0 h-dvh shrink-0 border-r border-(--edge) ' + (compact ? 'w-[4.5rem]' : 'w-56 xl:w-60')}>{menu}</aside>
        : <MobileMenu onClose={onToggle}>{menu}</MobileMenu>)}
      {admin && settings === 'manager' && <CreateManagerDialog onClose={() => setSettings(null)}/>}
      {admin && settings === 'gym' && <ChangeGymNameModal currentGymName={user.gym_name} onClose={() => setSettings(null)}/>}
    </>
  );
}


