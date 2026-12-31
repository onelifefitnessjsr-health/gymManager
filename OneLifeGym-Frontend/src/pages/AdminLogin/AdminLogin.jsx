import { memberPortalEnabled } from "@/config/member.config";
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { adminLogin } from "@/api/auth";
import { toast } from "react-hot-toast";
import { useUser } from "@/app/context/useUser";
import { Helmet } from 'react-helmet-async';
import gym from '@/config/gym.config';
import AdminLoginForm from "./components/AdminLoginForm";

export default function AdminLogin() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useUser();

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      const data = await adminLogin(formData.email.trim(), formData.password);

      login(data.user);
      toast.success("Logged in successfully!");

      // Navigate based on user role
      if (data.user.role === 'manager') {
        navigate("/manager/dashboard");
      } else {
        navigate("/admin/dashboard");
      }
    } catch (error) {
      const message = error.response
        ? error.response.data?.message || "Could not sign in."
        : "Cannot reach the gym server. Please check the connection and try again.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>{`Trainer Login | ${gym.name}`}</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <main className="flex min-h-dvh w-full items-center justify-center bg-black px-4 py-6 text-white scheme-dark">
        <div className="route-enter flex w-full max-w-md flex-col gap-6 rounded-xl border border-neutral-800 bg-neutral-950 p-5 sm:p-8">
          <div className="flex flex-col gap-2 text-center">
            <h1 className="text-3xl font-bold tracking-tight text-white">Trainer Login</h1>
            <p className="text-sm text-neutral-300">Managers use their email. Admins can also use their username.</p>
          </div>
          <AdminLoginForm loading={loading} onSubmit={handleSubmit} />
          {/* Temporarily hidden; re-enable if local new-gym signup is needed again.
          {import.meta.env.DEV && (
            <NavLink to="/admin-signup" className="flex min-h-11 items-center justify-center rounded-md border border-neutral-600 px-2 text-center font-medium text-neutral-200 hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              Create new gym account
            </NavLink>
          )}
          */}
          {memberPortalEnabled && <p className="text-sm text-center mt-2">
            <NavLink to="/user-login" className="font-medium text-neutral-300 underline underline-offset-2 hover:text-white">
              Login as user
            </NavLink>
          </p>}
        </div>
      </main>
    </>
  );
}

