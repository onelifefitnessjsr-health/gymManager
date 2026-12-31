import { Link } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import gym from "@/config/gym.config";
import SiteBrand from "@/components/public-site/SiteBrand";

export default function Footer({ onLogin }) {
  return (
    <footer className="life-footer">
      <div className="life-wrap">
        <div className="life-footlinks">
          <SiteBrand landing />
          <a href="#programs">Programs</a>
          <a href="#gallery">Gallery</a>
          <a href="#membership">Membership</a>
          <Link to="/terms-and-conditions">Terms &amp; Conditions</Link>
          {/* Online registration link hidden per client request (kept for future use).
          {onLogin ? <button onClick={onLogin}>Member login</button> : <Link to="/user-register">Online registration</Link>}
          */}
          {onLogin && <button onClick={onLogin}>Member login</button>}
          <a href="#home" aria-label="Back to top" className="life-circle"><ArrowUp /></a>
        </div>
        <div className="life-credits">
          {import.meta.env.DEV && <Link to="/admin-signup">Admin signup</Link>}
          <span>© {new Date().getFullYear()} {gym.name}, {gym.city}. {gym.tagline}.</span>
          <a href="https://synapselabs.vercel.app/" target="_blank" rel="noreferrer">Designed by Synapse Labs</a>
        </div>
      </div>
    </footer>
  );
}
