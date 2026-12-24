import { useState } from "react";
import AuthSubmitButton from "@/components/auth/AuthSubmitButton";

export default function EmailVerificationForm({ loading, onSubmit }) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);

  const handleChange = (element, index) => {
    if (isNaN(element.value)) return false;

    setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);

    // Focus next input
    if (element.nextSibling) {
      element.nextSibling.focus();
    }
  };

  function handleSubmit(event) {
    event.preventDefault();
    onSubmit(otp.join(""));
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="flex justify-center gap-2">
        {otp.map((data, index) => {
          return (
            <input
              key={index}
              type="text"
              maxLength="1"
              value={data}
              onChange={(e) => handleChange(e.target, index)}
              onFocus={(e) => e.target.select()}
              className="w-12 h-12 text-center text-xl font-semibold border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            />
          );
        })}
      </div>
      <AuthSubmitButton loading={loading}>Verify Email</AuthSubmitButton>
    </form>
  );
}
