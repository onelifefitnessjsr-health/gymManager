import { useState } from 'react';
import SheetModal from '@/components/ui/SheetModal';
import StaffDateInput from '@/components/ui/StaffDateInput';
import { gymDay } from '@/utils/plans';

export default function CustomRangeDialog({ range, onClose, onApply }) {
  const [error, setError] = useState('');
  const today = gymDay();

  function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const start = fields.get('start');
    const end = fields.get('end');
    if (start > end) {
      setError('End date must be on or after the start date.');
      return;
    }
    onApply({ start, end });
  }

  return (
    <SheetModal title="Custom date range" onClose={onClose} closeOnBackdrop lockScroll maxWidthClassName="sm:max-w-xs"
      titleClassName="text-lg font-bold text-(--foreground)">
      <form onSubmit={submit} onChange={() => setError('')} className="space-y-4 overflow-y-auto p-4 sm:p-5">
        <div className="grid gap-3">
          <StaffDateInput label="Start date" name="start" required defaultValue={range?.start || today.slice(0, 7) + '-01'} />
          <StaffDateInput label="End date" name="end" required defaultValue={range?.end || today} />
        </div>
        {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2 text-sm font-semibold">
          <button type="button" onClick={onClose} className="staff-secondary min-h-11 px-4">Cancel</button>
          <button type="submit" className="staff-primary min-h-11 px-4">Apply dates</button>
        </div>
      </form>
    </SheetModal>
  );
}
