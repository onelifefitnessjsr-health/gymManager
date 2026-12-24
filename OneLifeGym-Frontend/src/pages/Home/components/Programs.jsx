import { useState } from "react";
import { ArrowUpRight, Plus, Minus } from "lucide-react";
import gym from "@/config/gym.config";

export default function Programs({ initial, onPricing }) {
  const [active, setActive] = useState(initial || gym.programs[0]);
  return (
    <section id="programs" className="life-band">
      <div className="life-wrap life-section">
        <p className="life-kicker">Programs</p>
        <h2>Train for <em>your goal.</em></h2>
        <div className="life-programs">
          <div>
            {gym.programs.map(item => (
              <div key={item.id} className="life-program" id={item.id}>
                <button onClick={() => setActive(active === item ? null : item)} aria-expanded={active === item}>
                  {item.name}{active === item ? <Minus /> : <Plus />}
                </button>
                {active === item && <div>
                  <p>{item.text}</p>
                  {item.pricing
                    ? <button className="life-link" onClick={() => onPricing(item.pricing)}>See prices <ArrowUpRight /></button>
                    : <a className="life-link" href="#contact">Talk to a trainer <ArrowUpRight /></a>}
                </div>}
              </div>
            ))}
          </div>
          <div className="life-photo">
            <img key={active?.id} loading="lazy" src={(active || gym.programs[0]).photo} alt="Inside the gym" />
          </div>
        </div>
      </div>
      <div className="life-marquee" aria-hidden="true">{[0, 1].map(i =>
        <div key={i}>{["Strength", "Cardio", "Conditioning", "Zumba", "Yoga", gym.shortName].map(label => <span key={label}>{label}</span>)}</div>
      )}</div>
    </section>
  );
}
