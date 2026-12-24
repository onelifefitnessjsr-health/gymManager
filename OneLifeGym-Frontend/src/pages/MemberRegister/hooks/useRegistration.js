import { useState } from "react";
import { toast } from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { registerMember } from "@/api/auth";
import { INITIAL_FORM, MAX_IMAGE_BYTES, validateDetails } from "../utils/registration";

const withoutKey = (obj, key) => { const n = { ...obj }; delete n[key]; return n; };

export function useRegistration() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [errors, setErrors] = useState({});
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const client = useQueryClient();

  const handleInputChange = (e) => {
    const { name, value, type, files, checked } = e.target;
    if (errors[name]) setErrors((prev) => withoutKey(prev, name));
    if (name === "phone") {
      setFormData((prev) => ({ ...prev, phone: value.replace(/\D/g, "").slice(0, 10), whatsappConsent: "" }));
      return;
    }
    if (name === "whatsappConsent") {
      setFormData(prev => ({ ...prev, whatsappConsent: checked ? "yes" : "" }));
      return;
    }
    if (name === "image" && files[0] && (!files[0].type.startsWith("image/") || !files[0].size || files[0].size > MAX_IMAGE_BYTES)) {
      setErrors((prev) => ({ ...prev, image: "Choose an image up to 7 MB." }));
      setFormData((prev) => ({ ...prev, image: null }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: type === "file" ? files[0] : value }));
  };

  const removePhoto = () => {
    setFormData((prev) => ({ ...prev, image: null }));
    setErrors((prev) => withoutKey(prev, "image"));
  };

  const handleTermsChange = (checked) => {
    setAcceptedTerms(checked);
    if (checked && errors.terms) setErrors((prev) => withoutKey(prev, "terms"));
  };

  const goToPlan = () => {
    const errs = validateDetails(formData, acceptedTerms);
    if (errors.image) errs.image = errors.image;
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setStep(2);
  };

  const backToDetails = () => {
    setStep(1);
    setSelectedPlan(null);
  };

  const submitRegistration = async (data) => {
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(data).forEach(([k, v]) => {
        if (k === "start_date") return;
        if (v || v === 0) fd.append(k, v);
      });
      await registerMember(fd);
      client.invalidateQueries({ queryKey: ['dashboard', 'pendingApprovals'] });
      setStep(3);
    } catch (error) {
      if (error.response?.data?.field === "image") {
        setErrors((prev) => ({ ...prev, image: error.response.data.message }));
        setStep(1);
        return;
      }
      client.invalidateQueries({ queryKey: ['plans'] });
      setSelectedPlan(null);
      toast.error(error.response?.data?.message || "Could not submit registration");
    } finally {
      setLoading(false);
    }
  };

  const confirmPlan = async () => {
    if (!selectedPlan || loading) return;
    await submitRegistration(selectedPlan === "skip" ? formData :
      { ...formData, planId: selectedPlan._id, version: selectedPlan.version });
  };

  return {
    step, formData, loading, selectedPlan, errors, acceptedTerms,
    handleInputChange, handleTermsChange, removePhoto, goToPlan, backToDetails, setSelectedPlan, confirmPlan,
  };
}
