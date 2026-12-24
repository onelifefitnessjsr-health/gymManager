import AuthCard from "@/components/auth/AuthCard";
import ResetCodeForm from "@/components/auth/ResetCodeForm";

export default function AdminResetCodeCard({ loading, onSubmit }) {
  return (
    <AuthCard
      title="Enter verification code"
      subtitle="Enter the code sent to your registered email. It expires in five minutes."
    >
      <ResetCodeForm loading={loading} onSubmit={onSubmit} />
    </AuthCard>
  );
}
