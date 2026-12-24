import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { requestMemberPasswordReset } from "@/api/auth";
import { toast } from "react-hot-toast";
import MemberResetRequestCard from "./components/MemberResetRequestCard";

export default function MemberForgotPassword() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (email) => {
    setLoading(true);
    try {
      await requestMemberPasswordReset(email);
      toast.success("Reset code sent successfully!");
      navigate("/user-forgot-password/otp-verification", { state: { email } });
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to send reset code");
    } finally {
      setLoading(false);
    }
  };

  return <MemberResetRequestCard loading={loading} onSubmit={handleSubmit} />;
}
