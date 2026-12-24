// Registration step 1: personal details, address and the terms checkbox.
import { motion } from "motion/react";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import MemberDetailsFields from "@/components/members/MemberDetailsFields";
import { Link } from "react-router-dom";
import { INPUT_CLS, LABEL_CLS } from "../utils/registration";

export default function DetailsStep({ formData, errors, onChange, onRemovePhoto, acceptedTerms, onTermsChange, onNext }) {
  const photoInput = useRef(null);
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
      className="space-y-4"
    >
      <MemberDetailsFields values={formData} errors={errors} onChange={onChange} phoneField="phone" compact nativeDate
        inputClass={INPUT_CLS} labelClass={LABEL_CLS + " mb-1"} />
      {formData.phone.length === 10 && (
        <label className="flex items-start gap-3 py-1 text-sm leading-5 text-(--muted)">
          <input type="checkbox" name="whatsappConsent" checked={formData.whatsappConsent === "yes"}
            onChange={onChange} className="size-5 shrink-0 accent-(--gold)" />
          Send me membership confirmations, invoices and expiry notices on WhatsApp. I can opt out at the front desk.
        </label>
      )}
      <div className="space-y-1">
        <label htmlFor="member-photo" className={LABEL_CLS}>Profile photo (optional)</label>
        <input id="member-photo" name="image" type="file" accept="image/*" onChange={onChange} ref={photoInput}
          aria-invalid={errors.image ? true : undefined} aria-describedby={errors.image ? "photo-error" : "photo-limit"}
          className={`${INPUT_CLS} cursor-pointer file:mr-3 file:rounded-md file:bg-white/10 file:px-2.5 file:py-1 file:text-sm file:text-white`} />
        {errors.image && <p id="photo-error" role="alert" className="text-sm text-red-400">{errors.image}</p>}
        {formData.image && <p className="truncate text-sm text-(--muted)">{formData.image.name}</p>}
        {(formData.image || errors.image) && (
          <button type="button" className="min-h-11 text-sm text-(--gold) underline underline-offset-2" onClick={() => {
            photoInput.current.value = "";
            onRemovePhoto();
          }}>Remove photo</button>
        )}
        <p id="photo-limit" className="text-sm text-(--muted)">Maximum file size of 7 MB.</p>
      </div>

      <div>
        <div className="flex items-center gap-3 rounded-lg border border-(--line) bg-[#1c1d20] px-3">
          <input type="checkbox" id="terms" checked={acceptedTerms} onChange={(e) => onTermsChange(e.target.checked)}
            aria-invalid={errors.terms ? true : undefined} aria-describedby={errors.terms ? "terms-error" : undefined}
            className="size-5 shrink-0 cursor-pointer accent-(--gold)" />
          <label htmlFor="terms" className="w-full cursor-pointer py-3 text-sm text-(--muted)">
            I agree to the{" "}
            <Link
              to="/terms-and-conditions"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-(--gold) underline underline-offset-2 hover:text-white"
            >
              Terms and Conditions
            </Link>
          </label>
        </div>
        {errors.terms && <p id="terms-error" role="alert" className="mt-1 text-sm text-red-400">{errors.terms}</p>}
      </div>

      <button type="button" onClick={onNext} className="life-btn w-full">
        Choose Your Plan
        <ArrowUpRight size={18} aria-hidden="true" />
      </button>
    </motion.div>
  );
}
