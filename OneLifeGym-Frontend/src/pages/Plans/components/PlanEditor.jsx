import { useState } from 'react';
import SheetModal from '@/components/ui/SheetModal';
import { SHEET_INPUT_CLASS as input } from '@/components/ui/SheetForm';

export default function PlanEditor({ initial, busy, error, onSave, onClose }) {
  const [unit, setUnit] = useState(initial.unit || 'months');
  const edit = Boolean(initial._id);
  function submit(e) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    onSave({ name: form.get('name'), description: form.get('description'), price: Number(form.get('price')),
      duration: Number(form.get('duration')), unit, public: form.has('public'), status: form.get('status'),
      ...(edit && { version: initial.version }) });
  }
  return (
    <SheetModal title={edit ? 'Edit plan' : 'Create plan'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4 overflow-y-auto p-5 text-sm font-medium [&_label]:block [&_input]:mt-1 [&_select]:mt-1">
        <label>Plan name<input name="name" required pattern=".*\S.*" title="Enter a plan name" maxLength={80} placeholder="e.g. Morning membership" defaultValue={initial.name} className={input}/></label>
        <div className="grid grid-cols-2 gap-3">
          <label>Duration<input name="duration" type="number" required min="1" max={{days:36525,months:1200,years:100}[unit]} defaultValue={initial.duration ?? 1} className={input}/></label>
          <label>Unit<select value={unit} onChange={e => setUnit(e.target.value)} className={input}>
            <option value="days">Days</option><option value="months">Months</option><option value="years">Years</option>
          </select></label>
        </div>
        <label>Price (₹)<input type="number" name="price" required min="0" max="99999999" step="0.01" defaultValue={initial.price} className={input}/></label>
        <label>Description (optional)<textarea name="description" rows={3} maxLength={500} defaultValue={initial.description} className={input}/></label>
        <label>Status<select name="status" defaultValue={initial.status || 'active'} className={input}><option value="active">Active</option><option value="paused">Paused</option></select></label>
        <label><input type="checkbox" name="public" defaultChecked={initial.public} className="mr-2 accent-(--primary)"/>Show on website and online registration when active</label>
        {error && <p role="alert" className="text-red-700">{error.response?.data?.message || 'Could not save. Try again.'}</p>}
        <button disabled={busy} className="w-full staff-primary px-4 py-3 disabled:opacity-50">{busy ? 'Saving…' : edit ? 'Save changes' : 'Save plan'}</button>
      </form>
    </SheetModal>
  );
}
