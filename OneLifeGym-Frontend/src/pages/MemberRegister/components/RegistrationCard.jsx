import { AnimatePresence, MotionConfig } from "motion/react";
import { ArrowLeft } from "lucide-react";
import SiteBrand from "@/components/public-site/SiteBrand";

export default function RegistrationCard({ step, onBack, children }) {
  return (
    <div className="life-theme">
      <header className="life-page-header">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:min-h-20 sm:px-8">
          <SiteBrand />
          {step < 3 && (
            <button type="button" onClick={onBack} className="life-page-back">
              <ArrowLeft size={16} aria-hidden="true" />
              {step === 2 ? "Back to Details" : "Back to Home"}
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pt-7 pb-12 sm:px-6 sm:pt-12 sm:pb-16">
        <h1 className="life-page-title mb-5 sm:mb-7">
          {step === 3 ? <>Registration <em>received</em></> : <>New <em>Registration</em></>}
        </h1>

        <div className="rounded-xl border border-(--line) bg-[#121315]">
          {step < 3 && (
            <h2 className="flex flex-wrap items-baseline justify-between gap-2 border-b border-(--line) px-4 py-3.5 text-lg font-semibold sm:px-7 sm:py-4">
              {step === 1 ? "Your details" : "Choose a plan"}
              <span className="text-xs font-semibold tracking-wider text-(--gold) uppercase">Step {step} of 2</span>
            </h2>
          )}
          <div className="p-4 sm:p-7">
            <MotionConfig reducedMotion="user">
              <AnimatePresence mode="wait">
                {children}
              </AnimatePresence>
            </MotionConfig>
          </div>
        </div>
      </main>
    </div>
  );
}
