import { useState } from "react";
import { NavLink } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import AuthSubmitButton from "@/components/auth/AuthSubmitButton";

const inputClass = "min-h-11 w-full rounded-md border border-neutral-600 bg-black px-3 py-2 text-base text-white placeholder:text-neutral-400 focus:outline-2 focus:outline-offset-2 focus:outline-white";

export default function AdminLoginForm({ loading, onSubmit }) {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  function handleSubmit(event) {
    event.preventDefault();
    if (!loading) onSubmit(formData);
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-1">
        <label htmlFor="staff-email" className="text-sm font-medium text-white text-start">Email or Username</label>
        <input
          type="text"
          id="staff-email" name="email" autoComplete="username" autoCapitalize="none"
          value={formData.email}
          onChange={handleInputChange}
          className={inputClass}
          placeholder="you@example.com or username"
          required
        />
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="staff-password" className="text-sm font-medium text-white text-start">Password</label>
          <NavLink to="/forgot-password" className="py-2 text-right text-sm text-neutral-300 underline underline-offset-2 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Forgot admin password?</NavLink>
        </div>
        <div className="relative w-full">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            id="staff-password" autoComplete="current-password"
            value={formData.password}
            onChange={handleInputChange}
            placeholder="••••••••"
            required
            className={`${inputClass} pr-12`}
          />

          <button
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword((s) => !s)}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-md text-neutral-400 hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>
      <AuthSubmitButton loading={loading} colorClassName="min-h-11 border border-neutral-500 bg-neutral-800 hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Sign In</AuthSubmitButton>
    </form>
  );
}

