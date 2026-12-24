import { useState } from "react";
import AuthField from "./AuthField";
import AuthSubmitButton from "./AuthSubmitButton";

export default function ResetRequestForm({ loading, onSubmit }) {
  const [email, setEmail] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(email);
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <AuthField
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="you@example.com"
        required
      />
      <AuthSubmitButton loading={loading}>Send Reset Code</AuthSubmitButton>
    </form>
  );
}
