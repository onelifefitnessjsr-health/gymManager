import { lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import useAddMemberDraft from '@/components/members/useAddMemberDraft';
import Sidebar from '@/components/sidebar/Sidebar';
import '@/styles/staff.css';

const desktopScreen = window.matchMedia('(min-width: 64rem)');
const AddMemberModal = lazy(() => import('@/components/members/AddMemberModal'));

export default function AdminLayout() {
  const [desktop, setDesktop] = useState(desktopScreen.matches);
  const [collapsed, setCollapsed] = useState(() => {
    try { return sessionStorage.getItem('staff-menu-hidden') === 'true'; }
    catch { return false; }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const { openAddMember, draftId, isOpen, closeAddMember, clearAddMember } = useAddMemberDraft();

  useLayoutEffect(() => {
    setMobileOpen(false);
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
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  const expanded = desktop ? !collapsed : mobileOpen;
  return (
    <div className="staff-shell flex min-h-dvh overflow-x-clip">
      <Sidebar desktop={desktop} expanded={expanded} onToggle={toggle}
        onNavigate={navigateFromMenu} key={pathname}/>
      <main className="admin-root min-w-0 flex-1 overflow-x-hidden">
        <Suspense fallback={<p role="status" className="p-5">Loading…</p>}>
          <Outlet context={{ desktop, expanded, toggle, openAddMember }}/>
        </Suspense>
        {/* Keep the form mounted outside the route outlet and inside the staff styles. */}
        {draftId !== undefined && <Suspense fallback={null}>
          <AddMemberModal key={draftId} isOpen={isOpen} onClose={closeAddMember} onSaved={clearAddMember}/>
        </Suspense>}
      </main>
    </div>
  );
}
