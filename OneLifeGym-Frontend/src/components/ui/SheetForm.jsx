// Field styles for the rounded "sheet" forms (Add Member, Add Subscription).
//
// <SheetField label="Phone" required><input className={SHEET_INPUT_CLASS} … /></SheetField>

export const SHEET_INPUT_CLASS =
  'w-full px-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:border-gray-400 transition';

export const SHEET_LABEL_CLASS =
  'block mb-1.5 text-sm text-gray-700';

export function SheetField({ label, required, children }) {
  return (
    <label className="block min-w-0">
      <span className={SHEET_LABEL_CLASS}>
        {label}{required && <> <span className="text-red-400">*</span></>}
      </span>
      {children}
    </label>
  );
}
