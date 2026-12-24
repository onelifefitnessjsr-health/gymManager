import { Menu } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';

export default function MenuButton() {
  const { desktop, expanded, toggle } = useOutletContext();
  if (desktop) return null;
  return (
    <button type="button" onClick={toggle} title="Open menu"
      aria-label="Toggle dashboard menu" aria-expanded={expanded} aria-controls={expanded ? 'staff-menu' : undefined}
      className="grid size-11 shrink-0 place-items-center rounded-xl text-(--foreground) hover:bg-(--control)">
      <Menu size={22} strokeWidth={1.9} aria-hidden="true"/>
    </button>
  );
}
