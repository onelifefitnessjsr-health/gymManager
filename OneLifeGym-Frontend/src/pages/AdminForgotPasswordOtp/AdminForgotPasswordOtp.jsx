import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { verifyAdminResetOtp } from "@/api/auth";
import { toast } from "react-hot-toast";
import AdminResetCodeCard from "./components/AdminResetCodeCard";

export default function AdminForgotPasswordOtp() {
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email;

  const handleSubmit = async (otp) => {
    if (!email) {
      toast.error("Email not found. Please try again");
      navigate("/forgot-password");
      return;
    }

    setLoading(true);
    try {
      const { resetToken } = await verifyAdminResetOtp(email, otp);
      toast.success("OTP verified successfully!");
      navigate("/reset-password", { replace: true, state: { email, resetToken } });
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  return <AdminResetCodeCard loading={loading} onSubmit={handleSubmit} />;
}
