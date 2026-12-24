// Label + input for the auth cards. Extra props go straight to the <input>.

export default function AuthField({ label, ...inputProps }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-700 text-start">{label}</label>
      <input
        className="input input-bordered px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-primary"
        {...inputProps}
      />
    </div>
  );
}
