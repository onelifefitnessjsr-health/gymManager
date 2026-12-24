import { gymDay } from '@/utils/plans';

export const INITIAL_FORM = {
  name: "", email: "", phone: "", address: "",
  dob: "", gender: "", gym_time: "",
  image: null,
};

export const INPUT_CLS =
  "block min-h-11 w-full min-w-0 rounded-lg border border-(--line) bg-[#1c1d20] px-3 py-2 text-base text-white placeholder:text-(--muted) focus:border-(--gold) aria-invalid:border-red-400";

export const LABEL_CLS =
  "block text-sm font-medium text-white";

export const ERROR_INPUT_CLS = "border-red-500/60 focus:border-red-500/80";

export const MAX_IMAGE_BYTES = 7 * 1024 * 1024;

// Errors for step 1, keyed by field name ({} when valid).
export function validateDetails(formData, acceptedTerms) {
  const errs = {};
  if (!formData.name.trim()) errs.name = "Full name is required.";
  if (formData.phone && !/^[0-9]{10}$/.test(formData.phone)) errs.phone = "Enter a valid 10-digit phone number.";
  if (formData.dob && (formData.dob < '1900-01-01' || formData.dob > gymDay())) errs.dob = "Enter a valid birth date.";
  if (!formData.gender) errs.gender = "Choose a gender.";
  if (!formData.address.trim()) errs.address = "Address is required.";
  if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errs.email = "Enter a valid email address.";
  if (!acceptedTerms) errs.terms = "You must agree to the Terms and Conditions.";
  return errs;
}
