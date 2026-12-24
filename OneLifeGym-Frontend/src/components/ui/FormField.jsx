// Label + control block used in admin-panel modals.
//
// <FormField label="Amount"><Input type="number" … /></FormField>

const cx = (...c) => c.filter(Boolean).join(" ");

export const controlClassName =
  "block min-h-10 w-full border border-zinc-300 rounded-lg px-3 py-1.5 text-base disabled:bg-gray-50";

export function FormField({ label, htmlFor, children }) {
  return (
    <div className="min-w-0">
      <label htmlFor={htmlFor} className="mb-1 block font-bold text-gray-800">
        {label}
      </label>
      {children}
    </div>
  );
}

export function Input({ className, ...props }) {
  return <input className={cx(controlClassName, className)} {...props} />;
}

export function Select({ className, children, ...props }) {
  return (
    <select className={cx(controlClassName, className)} {...props}>
      {children}
    </select>
  );
}
