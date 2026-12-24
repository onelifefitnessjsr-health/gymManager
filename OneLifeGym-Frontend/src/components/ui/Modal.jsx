// Classic centred dialog used across the admin panel (panel, title + × close, optional footer).
//
// <Modal title="Edit Subscription" onClose={close} closeDisabled={loading} closeOnBackdrop>
//   <form>…<ModalFooter>…buttons…</ModalFooter></form>
// </Modal>

const cx = (...c) => c.filter(Boolean).join(" ");

// Overlay + panel only (no header) — for custom headers such as loading skeletons.
export function ModalFrame({ onBackdropClick, widthClassName = "w-[90%]", children }) {
  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1002] p-4"
      onClick={onBackdropClick}
    >
      <div
        className={cx("modal-panel bg-(--panel) rounded-2xl border border-(--edge)", widthClassName, "max-w-[500px] max-h-[90vh] flex flex-col overflow-hidden")}
        onClick={onBackdropClick ? (e) => e.stopPropagation() : undefined}
      >
        {children}
      </div>
    </div>
  );
}

export function ModalHeader({ title, onClose, closeDisabled = false }) {
  return (
    <div className="p-6 border-b border-(--edge) flex justify-between items-center shrink-0">
      <h2 className="text-[1.5rem] font-bold text-gray-900 text-left">{title}</h2>
      <button
        className="text-gray-500 hover:text-gray-700 text-2xl font-bold cursor-pointer transition disabled:opacity-50"
        onClick={onClose}
        disabled={closeDisabled}
        aria-label="Close"
      >
        &times;
      </button>
    </div>
  );
}

export function ModalFooter({ children }) {
  return <div className="p-4 sm:p-6 border-t border-(--edge) flex flex-wrap justify-end gap-2 sm:gap-4 shrink-0">{children}</div>;
}

export default function Modal({
  title,
  onClose,
  closeDisabled = false,
  closeOnBackdrop = false, // clicking the dark area closes the modal
  widthClassName,
  children,
}) {
  return (
    <ModalFrame onBackdropClick={closeOnBackdrop ? onClose : undefined} widthClassName={widthClassName}>
      <ModalHeader title={title} onClose={onClose} closeDisabled={closeDisabled} />
      {children}
    </ModalFrame>
  );
}
