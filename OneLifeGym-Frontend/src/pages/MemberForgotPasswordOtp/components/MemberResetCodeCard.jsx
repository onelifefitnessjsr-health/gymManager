import AuthCard from "@/components/auth/AuthCard";
import ResetCodeForm from "@/components/auth/ResetCodeForm";

export default function MemberResetCodeCard({ loading, onSubmit }) {
  return (
    <AuthCard
      title="Enter verification code"
      subtitle="We have sent a verification code to your user email address"
    >
      <ResetCodeForm loading={loading} onSubmit={onSubmit} />
    </AuthCard>
  );
}
