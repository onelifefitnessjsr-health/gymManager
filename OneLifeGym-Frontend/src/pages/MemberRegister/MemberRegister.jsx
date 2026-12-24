import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useRegistration } from "./hooks/useRegistration";
import { usePlans } from "@/api/plans";
import RegistrationCard from "./components/RegistrationCard";
import DetailsStep from "./components/DetailsStep";
import PlanStep from "./components/PlanStep";
import SuccessStep from "./components/SuccessStep";

export default function MemberRegister() {
  const plans = usePlans("public");
  const navigate = useNavigate();
  const {
    step, formData, loading, selectedPlan, errors, acceptedTerms,
    handleInputChange, handleTermsChange, removePhoto, goToPlan, backToDetails, setSelectedPlan, confirmPlan,
  } = useRegistration();
  const goHome = () => navigate("/");

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [step]);

  return (
    <RegistrationCard step={step} onBack={step === 2 ? backToDetails : goHome}>
      {step === 1 && (
        <DetailsStep
          key="step1"
          formData={formData}
          errors={errors}
          onChange={handleInputChange}
          onRemovePhoto={removePhoto}
          acceptedTerms={acceptedTerms}
          onTermsChange={handleTermsChange}
          onNext={goToPlan}
        />
      )}
      {step === 2 && (
        <PlanStep
          key="step2"
          plans={plans.data || []} query={plans}
          selectedPlan={selectedPlan}
          onSelect={setSelectedPlan}
          loading={loading}
          onConfirm={confirmPlan}
          onBack={backToDetails}
        />
      )}
      {step === 3 && <SuccessStep key="step3" onHome={goHome} />}
    </RegistrationCard>
  );
}
