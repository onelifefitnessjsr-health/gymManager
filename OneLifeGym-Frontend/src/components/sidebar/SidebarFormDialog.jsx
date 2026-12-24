import SheetModal from '@/components/ui/SheetModal';

export default function SidebarFormDialog({
  title, onClose, onSubmit, busy, submitLabel, submitDisabled, error, children,
}) {
  const Body = onSubmit ? 'form' : 'div';
  const actionClass = 'min-h-10 px-3 py-1.5 disabled:opacity-60 sm:px-4';

  return (
    <SheetModal title={title} titleClassName="text-base font-bold sm:text-lg" maxWidthClassName="max-w-sm sm:max-w-md"
      onClose={onClose} closeDisabled={busy} closeOnBackdrop lockScroll>
      <Body onSubmit={onSubmit} className="flex min-h-0 flex-col text-[13px] leading-5 sm:text-sm">
        <div className="custom-scrollbar min-h-0 space-y-3 overflow-y-auto overscroll-contain px-4 py-3 sm:space-y-4 sm:px-5 sm:py-4">
          {children}
        </div>
        <div className="shrink-0 border-t border-(--edge) px-4 py-3 sm:px-5">
          {error && <p role="alert" className="mb-2 wrap-anywhere text-red-700">{error}</p>}
          <div className="flex flex-wrap justify-end gap-2">
            {onSubmit ? <>
              <button type="button" className={actionClass + ' staff-secondary'} onClick={onClose} disabled={busy}>Cancel</button>
              <button type="submit" className={actionClass + ' staff-primary'} disabled={busy || submitDisabled}>{submitLabel}</button>
            </> : <button autoFocus type="button" className={actionClass + ' staff-primary'} onClick={onClose}>Done</button>}
          </div>
        </div>
      </Body>
    </SheetModal>
  );
}
