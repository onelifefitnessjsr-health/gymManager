import MenuButton from './MenuButton';

export default function StaffPageTitle({ children, ref, compact = false }) {
  return (
    <div className="flex min-w-0 items-center gap-1 sm:gap-2">
      <MenuButton/>
      <h1 ref={ref} tabIndex={ref ? -1 : undefined} data-compact={compact} className="staff-page-title scroll-mt-6">{children}</h1>
    </div>
  );
}
