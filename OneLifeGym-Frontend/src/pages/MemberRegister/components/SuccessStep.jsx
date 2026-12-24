// Registration step 3: thank-you message.
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { memberPortalEnabled } from "@/config/member.config";

export default function SuccessStep({ onHome }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
      className="flex flex-col items-center gap-4 py-6 text-center sm:py-9"
    >
      <div className="grid size-16 place-items-center rounded-full border border-(--gold) text-(--gold)">
        <Check size={30} aria-hidden="true" />
      </div>
      <p className="max-w-sm text-base leading-relaxed text-(--muted)">
        {memberPortalEnabled
          ? 'Your request is pending. You can sign in after approval if you supplied your mobile number and date of birth.'
          : 'Your registration is pending review by the gym.'}
      </p>
      <button
        type="button"
        onClick={onHome}
        className="life-btn mt-2"
      >
        Back to Home
      </button>
    </motion.div>
  );
}
