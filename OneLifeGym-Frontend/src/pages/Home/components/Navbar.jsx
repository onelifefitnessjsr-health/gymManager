import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
// ArrowUpRight hidden with the Registration link below (kept for future use).
import { /* ArrowUpRight, */ Menu, MessageCircle, UserRound, X } from "lucide-react";
import SiteBrand from "@/components/public-site/SiteBrand";

import { whatsapp } from "../utils/membership";

const links = [
  ["home", "Home"], ["about", "About"], ["programs", "Programs"],
  ["gallery", "Gallery"], ["membership", "Membership"], ["contact", "Contact"],
];

export default function Navbar({ onLogin }) {
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState("home");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id));
    const track = () => {
      setScrolled(window.scrollY > 20);
      const current = sections.filter(section => section.getBoundingClientRect().top < window.innerHeight * 0.36).pop();
      setActive(current?.id || "home");
    };
    const close = e => { if (e.key === "Escape") setMenu(false); };
    track();
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("scroll", track);
      window.removeEventListener("keydown", close);
    };
  }, []);

  return (
    <>
    <header className={'life-header' + (scrolled || menu ? ' solid' : '')}>
      <div className="life-wrap life-nav" onClick={e => { if (e.target.closest("a")) setMenu(false); }}>
        <SiteBrand landing />
        <nav aria-label="Main" id="site-links" className={menu ? "is-open" : ""}>
          {links.map(([id, name]) => (
            <a key={id} href={"#" + id} aria-current={active === id ? "location" : undefined}>{name}</a>
          ))}
          {menu && <Link to="/dashboardpanel">Trainer Login</Link>}
        </nav>
        <div className="life-actions">
          <Link className="life-login staff-login" to="/dashboardpanel" aria-label="Trainer Login">
            <UserRound size={18} /><span>Trainer Login</span>
          </Link>
          {onLogin && <button className="life-login" aria-label="Member login" onClick={() => { setMenu(false); onLogin(); }}>
            <UserRound size={18} /><span>Login</span>
          </button>}
          {/* Public registration button hidden per client request (kept for future use).
          <Link className="life-btn" to="/user-register">Registration <ArrowUpRight size={19} /></Link>
          */}
          <button className="life-menu" aria-expanded={menu} aria-controls="site-links" aria-label={menu ? "Close menu" : "Open menu"} onClick={() => setMenu(!menu)}>
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {import.meta.env.DEV && !menu && (
        <nav aria-label="Local admin" className="life-dev-admin">
          <Link to="/admin-signup">Admin signup</Link>
        </nav>
      )}
    </header>
    {active !== 'home' && active !== 'contact' && !menu && (
      <a href={whatsapp} target="_blank" rel="noreferrer" className="life-chat" aria-label="Chat on WhatsApp" title="Chat on WhatsApp"><MessageCircle /></a>
    )}
    </>
  );
}
