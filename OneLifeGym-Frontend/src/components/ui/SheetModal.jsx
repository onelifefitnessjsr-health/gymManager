import { useLayoutEffect, useRef } from "react";
import { X } from "lucide-react";

// Centered modal for staff screens at all viewport sizes.
//
// <SheetModal title="Expiring Soon" subtitle="3 members" onClose={close}>…body…</SheetModal>

const cx = (...c) => c.filter(Boolean).join(" ");

export default function SheetModal({
  title,
  subtitle,
  onClose,
  isOpen = true,
  closeOnBackdrop = false,
  closeDisabled = false,
  lockScroll = false,
  maxWidthClassName = "sm:max-w-lg",
  maxHeightClassName = "max-h-[calc(100dvh-1.5rem)] sm:max-h-[85dvh]",
  panelClassName,
  titleClassName = "text-lg font-bold text-gray-900",
  zIndexClassName = "z-[1002]", // use a higher value when stacking on top of another sheet
  children,
}) {
  const dialog = useRef(null);
  const pointerStartedOnBackdrop = useRef(false);
  useLayoutEffect(() => {
    if (!isOpen) return;
    const node = dialog.current;
    node.showModal();
    // Close while the dialog is still mounted so the browser can restore focus.
    return () => node.close();
  }, [isOpen]);

  function requestClose() {
    if (!closeDisabled) onClose();
  }

  return (
    <dialog ref={dialog} aria-label={title} onCancel={event => { event.preventDefault(); requestClose(); }}
      onPointerDown={closeOnBackdrop ? event => {
        pointerStartedOnBackdrop.current = event.target === event.currentTarget;
      } : undefined}
      onClick={closeOnBackdrop ? event => {
        // A drag that starts on the form and ends outside should leave the dialog open.
        if (pointerStartedOnBackdrop.current && event.target === event.currentTarget) requestClose();
        pointerStartedOnBackdrop.current = false;
      } : undefined}
      className={cx("m-0 h-dvh max-h-none w-screen max-w-none open:flex fixed inset-0 bg-transparent items-center justify-center p-3 sm:p-4", zIndexClassName, lockScroll && "sheet-lock-scroll")}>
      <div className={cx("bg-(--panel) border border-(--edge) w-full", maxWidthClassName, "rounded-2xl flex flex-col", maxHeightClassName, "overflow-hidden shadow-xl", panelClassName)}>
        {/* Header */}
        <div className={cx("flex", subtitle ? "items-start" : "items-center", "justify-between gap-2 px-4 py-2.5 sm:px-5 sm:py-4 border-b border-gray-100 shrink-0")}>
          {subtitle ? (
            <div>
              <h2 className={titleClassName}>{title}</h2>
              <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
            </div>
          ) : (
            <h2 className={titleClassName}>{title}</h2>
          )}
          <button
            type="button"
            onClick={requestClose}
            disabled={closeDisabled}
            aria-label="Close"
            className="grid size-10 shrink-0 place-items-center rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-700 cursor-pointer transition disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
