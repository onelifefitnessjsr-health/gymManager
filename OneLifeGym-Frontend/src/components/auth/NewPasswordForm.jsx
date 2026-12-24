import { useState } from "react";
import AuthField from "./AuthField";
import AuthSubmitButton from "./AuthSubmitButton";

export default function NewPasswordForm({ loading, onSubmit, minLength = 6 }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(password, confirmPassword);
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <AuthField
        label="New Password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Enter new password"
        required
        minLength={minLength}
      />
      <AuthField
        label="Confirm Password"
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        placeholder="Confirm new password"
        required
        minLength={minLength}
      />
      <AuthSubmitButton loading={loading}>Reset Password</AuthSubmitButton>
    </form>
  );
}
