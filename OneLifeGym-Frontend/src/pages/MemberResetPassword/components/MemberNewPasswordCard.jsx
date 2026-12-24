import AuthCard from "@/components/auth/AuthCard";
import NewPasswordForm from "@/components/auth/NewPasswordForm";

export default function MemberNewPasswordCard({ loading, onSubmit }) {
  return (
    <AuthCard
      title="Set User Password"
      subtitle="Enter your new user password below"
    >
      <NewPasswordForm loading={loading} onSubmit={onSubmit} />
    </AuthCard>
  );
}
