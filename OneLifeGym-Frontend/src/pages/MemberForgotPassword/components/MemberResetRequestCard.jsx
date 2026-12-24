import { NavLink } from "react-router-dom";
import AuthCard, { AuthCardFooter } from "@/components/auth/AuthCard";
import ResetRequestForm from "@/components/auth/ResetRequestForm";

export default function MemberResetRequestCard({ loading, onSubmit }) {
  return (
    <AuthCard
      title="Reset user password"
      subtitle="Enter your email address and we'll send you a verification code"
    >
      <ResetRequestForm loading={loading} onSubmit={onSubmit} />
      <AuthCardFooter>
        <p className="text-gray-500">
          Remember your password? <NavLink to="/user-login" className="underline hover:text-black">Sign In</NavLink>
        </p>
        <p className="text-gray-500">
          Don't have an account? <NavLink to="/user-register" className="underline hover:text-black">Sign Up</NavLink>
        </p>
      </AuthCardFooter>
    </AuthCard>
  );
}
