import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { verifyMemberResetOtp } from "@/api/auth";
import { toast } from "react-hot-toast";
import MemberResetCodeCard from "./components/MemberResetCodeCard";

export default function MemberForgotPasswordOtp() {
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email;

  const handleSubmit = async (otp) => {
    if (!email) {
      toast.error("Email not found. Please try again");
      navigate("/user-forgot-password");
      return;
    }

    setLoading(true);
    try {
      const { resetToken } = await verifyMemberResetOtp(email, otp);
      toast.success("OTP verified successfully!");
      navigate("/user-reset-password", { replace: true, state: { email, resetToken } });
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  return <MemberResetCodeCard loading={loading} onSubmit={handleSubmit} />;
}
