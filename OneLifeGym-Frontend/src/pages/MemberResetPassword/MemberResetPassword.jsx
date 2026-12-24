import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { changeMemberPassword } from "@/api/auth";
import { toast } from "react-hot-toast";
import MemberNewPasswordCard from "./components/MemberNewPasswordCard";

export default function MemberResetPassword() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { state } = useLocation();

  if (!state?.email || !state?.resetToken) {
    return <Navigate to="/user-forgot-password" replace />;
  }

  const handleSubmit = async (password, confirmPassword) => {
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters long");
      return;
    }

    setLoading(true);
    try {
      await changeMemberPassword(state.email, password, state.resetToken);

      toast.success("Password reset successfully!");
      navigate("/user-login");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return <MemberNewPasswordCard loading={loading} onSubmit={handleSubmit} />;
}
