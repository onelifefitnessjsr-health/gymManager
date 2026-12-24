// Standard admin-panel button.
// variant: "primary" | "secondary"

const BASE = "py-2 px-4 sm:px-6 font-semibold cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed";
const VARIANTS = {
  primary: "staff-primary",
  secondary: "staff-secondary",
};

export default function Button({ variant = "primary", type = "button", className = "", ...props }) {
  return <button type={type} className={[BASE, VARIANTS[variant], className].filter(Boolean).join(" ")} {...props} />;
}
