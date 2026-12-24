import { useState } from "react";
import AuthField from "./AuthField";
import AuthSubmitButton from "./AuthSubmitButton";

export default function ResetCodeForm({ loading, onSubmit }) {
  const [otp, setOtp] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(otp);
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <AuthField
        label="Verification Code"
        type="text"
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
        placeholder="Enter 6-digit code"
        required
        maxLength={6}
      />
      <AuthSubmitButton loading={loading}>Verify Code</AuthSubmitButton>
    </form>
  );
}
