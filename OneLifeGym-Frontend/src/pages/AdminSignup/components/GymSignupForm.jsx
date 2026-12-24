import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Eye, EyeOff } from "lucide-react";
import { createLocalAdmin, getLocalAdminSetup, registerGym } from "@/api/auth";
import gym from "@/config/gym.config";
import AuthSubmitButton from "@/components/auth/AuthSubmitButton";

const fields = [
  ["gym_name", "Gym name", "text", "organization"],
  ["name", "Admin name", "text", "name"],
  ["email", "Email", "email", "email"],
];

export default function GymSignupForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("checking");
  const [showPassword, setShowPassword] = useState(false);
  const minimum = mode === "local" ? 15 : 12;

  useEffect(() => {
    let active = true;
    getLocalAdminSetup().then(({ available }) => {
      if (active) setMode(available ? "local" : "closed");
    }).catch(err => {
      if (active) setMode(err.response?.status === 404 ? "email" : "failed");
    });
    return () => { active = false; };
  }, []);

  if (mode === "checking") return <p role="status" className="my-6">Checking admin setup…</p>;
  if (mode === "failed") return <p role="alert" className="my-6">Could not check admin setup. Check the local server and refresh.</p>;
  if (mode === "closed") return <p className="my-6">This local gym already has an admin. Sign in with your existing credentials.</p>;

  async function submit(event) {
    event.preventDefault();
    if (loading) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    values.email = values.email.trim().toLowerCase();
    if (Array.from(values.password).length < minimum || new TextEncoder().encode(values.password).length > 72) {
      setError(`Use at least ${minimum} characters and at most 72 bytes for the password.`);
      return;
    }
    setLoading(true);
    setError("");
    try {
      if (mode === "local") {
        await createLocalAdmin(values);
        toast.success("Local admin created. Sign in to open the dashboard.");
        navigate("/dashboardpanel", { replace: true });
        return;
      }
      await registerGym(values);
      navigate("/otp-verification", { state: { email: values.email } });
    } catch (err) {
      setError(err.response?.data?.message || "Could not reach the gym server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="my-6 flex flex-col gap-4">
      {mode === "local" && <p className="text-sm text-gray-300">One-time local setup. Use a test email and a development password. No verification email will be sent.</p>}
      {fields.map(([name, label, type, autoComplete]) => (
        <label key={name} className="flex flex-col gap-1 text-sm font-medium">
          {label}
          <input name={name} type={type} autoComplete={autoComplete} required
            defaultValue={name === "gym_name" ? gym.name : undefined}
            maxLength={{ name: 80, gym_name: 50, email: 254 }[name]}
            className="rounded-md border border-gray-500 bg-gray-900 px-3 py-2 text-base focus:ring-2 focus:ring-blue-400" />
        </label>
      ))}
      <div className="flex flex-col gap-1 text-sm font-medium">
        <label htmlFor="admin-signup-password">Password (at least {minimum} characters)</label>
        <div className="relative">
          <input id="admin-signup-password" name="password" type={showPassword ? "text" : "password"}
            autoComplete="new-password" minLength={minimum} required
            className="w-full rounded-md border border-gray-500 bg-gray-900 py-2 pl-3 pr-12 text-base focus:ring-2 focus:ring-blue-400" />
          <button type="button" aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword(visible => !visible)}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-md text-gray-300 hover:text-white focus-visible:ring-2 focus-visible:ring-blue-400">
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      <AuthSubmitButton loading={loading} colorClassName="bg-blue-600 hover:bg-blue-700">
        {mode === "local" ? "Create local admin" : "Send verification code"}
      </AuthSubmitButton>
    </form>
  );
}
