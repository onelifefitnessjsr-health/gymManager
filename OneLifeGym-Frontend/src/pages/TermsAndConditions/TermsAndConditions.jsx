import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import SiteBrand from "@/components/public-site/SiteBrand";
import MembershipTerms from "./components/MembershipTerms";

export default function TermsAndConditions() {
  return (
    <div className="life-theme">
      <header className="life-page-header">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:min-h-20 sm:px-8">
          <SiteBrand />
          <Link to="/" className="life-page-back">
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-7 pb-12 sm:px-8 sm:pt-12 sm:pb-16">
        <h1 className="life-page-title mb-5 sm:mb-7">Terms <em>and Conditions</em></h1>
        <MembershipTerms />
      </main>
    </div>
  );
}
