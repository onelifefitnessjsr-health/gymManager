import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { changeAdminPassword } from "@/api/auth";
import { toast } from "react-hot-toast";
import AdminNewPasswordCard from "./components/AdminNewPasswordCard";

export default function AdminResetPassword() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state?.email || !state?.resetToken) {
    return <Navigate to="/forgot-password" replace />;
  }

  const handleSubmit = async (password, confirmPassword) => {
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (Array.from(password).length < 15 || new TextEncoder().encode(password).length > 72) {
      toast.error("Use at least 15 characters and at most 72 bytes.");
      return;
    }

    setLoading(true);
    try {
      await changeAdminPassword(state.email, password, state.resetToken);

      toast.success("Password reset successfully!");
      navigate("/dashboardpanel", { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reset password");
      if (error.response?.status === 401) navigate("/forgot-password", { replace: true });
    } finally {
      setLoading(false);
    }
  };

  return <AdminNewPasswordCard loading={loading} onSubmit={handleSubmit} />;
}
