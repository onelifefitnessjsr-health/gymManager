import AuthCard from "@/components/auth/AuthCard";
import NewPasswordForm from "@/components/auth/NewPasswordForm";

export default function AdminNewPasswordCard({ loading, onSubmit }) {
  return (
    <AuthCard
      title="Reset your password"
      subtitle="Use at least 15 characters and at most 72 bytes."
    >
      <NewPasswordForm loading={loading} onSubmit={onSubmit} minLength={15} />
    </AuthCard>
  );
}
