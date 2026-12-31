import { useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import AboutUs from "./components/AboutUs";
import Programs from "./components/Programs";
import Gallery from "./components/Gallery";
import Pricing from "./components/Pricing";
import Location from "./components/Location";
import LoginModal from "./components/LoginModal";
import { usePlans } from "@/api/plans";
import useLandingMotion from "./hooks/useLandingMotion";
import gym from "@/config/gym.config";
import { memberPortalEnabled } from "@/config/member.config";
import "./components/Home.css";
import Footer from "./components/Footer";

export default function Home({ openLoginOnLoad = false }) {
  const root = useRef(null);
  const navigate = useNavigate();
  const [login, setLogin] = useState(openLoginOnLoad);
  const openLogin = memberPortalEnabled ? () => setLogin(true) : undefined;
  const plans = usePlans("public");
  const [selection, setSelection] = useState(() => new URLSearchParams(window.location.search).get("cat") || "");
  const [initialProgram] = useState(() => gym.programs.find(item => item.id === window.location.hash.slice(1)));
  useLandingMotion(root);

  useLayoutEffect(() => {
    const hash = window.location.hash.slice(1);
    const page = window.location.pathname.slice(1);
    const directEnquiry = page === "contact" && window.location.search && window.matchMedia("(max-width: 960px)").matches;
    const target = hash === "pricing" ? "membership" : hash || (directEnquiry ? "enquiry-form" : page);
    if (!target) return;
    const scrollToTarget = () => {
      const section = document.getElementById(target);
      if (section?.tagName === "DETAILS") section.open = true;
      section?.scrollIntoView({ behavior: "instant" });
    };
    // Position the gallery before its entrance animation paints.
    if (target === "gallery") return scrollToTarget();
    const frame = requestAnimationFrame(scrollToTarget);
    return () => cancelAnimationFrame(frame);
  }, []);

  function showPrices(target) {
    if (target === "extras") document.getElementById("extras").open = true;
    window.location.hash = target === "extras" ? "extras" : "membership";
  }

  function choosePlan(cat) {
    setSelection(cat);
    const narrow = window.matchMedia("(max-width: 960px)").matches;
    window.location.hash = narrow ? "enquiry-form" : "contact";
    if (!narrow) root.current.querySelector('input[name="name"]').focus({ preventScroll: true });
  }

  return (
    <main ref={root} className="life-site life-theme w-full max-w-full overflow-x-hidden">
      <a href="#about" className="life-skip">Skip to content</a>
      <Navbar onLogin={openLogin} />
      <Hero />
      <AboutUs />
      <Programs initial={initialProgram} onPricing={showPrices} />
      <Gallery />
      <Pricing query={plans} onChoose={choosePlan} />
      <Location plans={plans.data || []} selection={selection} setSelection={setSelection} />
      <Footer onLogin={openLogin} />
      {memberPortalEnabled && <LoginModal isOpen={login} onClose={() => setLogin(false)} onOpenRegister={() => navigate("/user-register")} />}
    </main>
  );
}
