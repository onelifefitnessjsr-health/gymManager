import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { requestAdminPasswordReset } from "@/api/auth";
import { toast } from "react-hot-toast";
import AdminResetRequestCard from "./components/AdminResetRequestCard";

export default function AdminForgotPassword() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (email) => {
    setLoading(true);
    try {
      await requestAdminPasswordReset(email);
      toast.success("If your email is registered, check your inbox for a code.");
      navigate("/forgot-password/otp-verification", { state: { email } });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send reset code");
    } finally {
      setLoading(false);
    }
  };

  return <AdminResetRequestCard loading={loading} onSubmit={handleSubmit} />;
}
