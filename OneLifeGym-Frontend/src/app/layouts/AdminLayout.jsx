import { lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { LoaderCircle } from 'lucide-react';
import useAddMemberDraft from '@/components/members/useAddMemberDraft';
import { useUser } from '@/app/context/useUser';
import Sidebar from '@/components/sidebar/Sidebar';
import '@/styles/staff.css';

const pageLoading = (
  <div role="status" aria-live="polite" className="grid min-h-[50dvh] place-items-center p-6 text-sm text-(--muted)">
    <span className="inline-flex items-center gap-2">
      <LoaderCircle size={18} className="animate-spin" aria-hidden="true"/>
      Loading page…
    </span>
  </div>
);

const desktopScreen = window.matchMedia('(min-width: 64rem)');
const AddMemberModal = lazy(() => import('@/components/members/AddMemberModal'));

export default function AdminLayout() {
  const [desktop, setDesktop] = useState(desktopScreen.matches);
  const [collapsed, setCollapsed] = useState(() => {
    try { return sessionStorage.getItem('staff-menu-hidden') === 'true'; }
    catch { return false; }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pendingPath, setPendingPath] = useState(null);
  const { pathname } = useLocation();
  const isAdmin = useUser().user?.role === 'admin';
  const { openAddMember, draftId, isOpen, closeAddMember, clearAddMember } = useAddMemberDraft();

  useLayoutEffect(() => {
    setMobileOpen(false);
    setPendingPath(null);
  }, [pathname]);

  useEffect(() => {
    function resize() {
      setDesktop(desktopScreen.matches);
      setMobileOpen(false);
    }
    desktopScreen.addEventListener('change', resize);
    return () => desktopScreen.removeEventListener('change', resize);
  }, []);

  function toggle() {
    if (!desktop) return setMobileOpen(open => !open);
    setCollapsed(!collapsed);
    try { sessionStorage.setItem('staff-menu-hidden', String(!collapsed)); }
    catch { /* The menu can still be toggled without storage. */ }
  }

  function navigateFromMenu(event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = event.currentTarget?.pathname;
    setMobileOpen(false);
    if (target && target !== pathname) setPendingPath(target);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  const expanded = desktop ? !collapsed : mobileOpen;
  const switching = pendingPath && pendingPath !== pathname;
  return (
    <div className="staff-shell flex min-h-dvh overflow-x-clip">
      <Sidebar desktop={desktop} expanded={expanded} onToggle={toggle}
        onNavigate={navigateFromMenu} key={pathname}/>
      <main className="admin-root min-w-0 flex-1 overflow-x-hidden">
        {switching ? pageLoading : (
          <Suspense key={pathname} fallback={pageLoading}>
            <Outlet context={{ desktop, expanded, toggle, ...(isAdmin ? { openAddMember } : {}) }}/>
          </Suspense>
        )}
        {/* Keep the form mounted outside the route outlet and inside the staff styles. */}
        {isAdmin && draftId !== undefined && <Suspense fallback={null}>
          <AddMemberModal key={draftId} isOpen={isOpen} onClose={closeAddMember} onSaved={clearAddMember}/>
        </Suspense>}
      </main>
    </div>
  );
}
