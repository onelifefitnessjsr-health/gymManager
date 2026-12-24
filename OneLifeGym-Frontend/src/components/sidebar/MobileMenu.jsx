import { useLayoutEffect, useRef } from 'react';

export default function MobileMenu({ children, onClose }) {
  const dialog = useRef(null);
  const backdrop = useRef(false);

  useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);

  return (
    <dialog ref={dialog} aria-label="Dashboard menu"
      className="sheet-lock-scroll fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-transparent"
      onCancel={event => { event.preventDefault(); onClose(); }}
      onPointerDown={event => { backdrop.current = event.target === event.currentTarget; }}
      onClick={event => {
        if (backdrop.current && event.target === event.currentTarget) onClose();
        backdrop.current = false;
      }}>
      <div className="staff-drawer h-full w-[min(19rem,87vw)] shadow-xl">{children}</div>
    </dialog>
  );
}
