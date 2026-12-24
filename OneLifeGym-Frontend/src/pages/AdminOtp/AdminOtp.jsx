import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { verifyAdminOtp } from "@/api/auth";
import { toast } from "react-hot-toast";
import AuthCard from "@/components/auth/AuthCard";
import EmailVerificationForm from "./components/EmailVerificationForm";

export default function AdminOtp() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { email } = useLocation().state || {};

  const handleSubmit = async (code) => {
    setLoading(true);
    try {
      const data = await verifyAdminOtp(email, code);

      if (data.success) {
        toast.success("Email verified successfully!");
        navigate("/dashboardpanel");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to verify OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Verify your email"
      subtitle="Enter the 6-digit code sent to your email"
    >
      <EmailVerificationForm loading={loading} onSubmit={handleSubmit} />
    </AuthCard>
  );
}
