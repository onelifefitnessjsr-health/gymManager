import { NavLink } from "react-router-dom";
import AuthCard, { AuthCardFooter } from "@/components/auth/AuthCard";
import ResetRequestForm from "@/components/auth/ResetRequestForm";

export default function AdminResetRequestCard({ loading, onSubmit }) {
  return (
    <AuthCard
      title="Reset your password"
      subtitle="Enter your email address and we'll send you a verification code"
    >
      <ResetRequestForm loading={loading} onSubmit={onSubmit} />
      <AuthCardFooter>
        <p className="text-gray-500">
          Remember your password? <NavLink to="/dashboardpanel" className="underline hover:text-black">Sign In</NavLink>
        </p>
      </AuthCardFooter>
    </AuthCard>
  );
}
