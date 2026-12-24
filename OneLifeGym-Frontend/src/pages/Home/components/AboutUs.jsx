import { useState } from "react";
import { ArrowUpRight, Check, Minus, Plus } from "lucide-react";
import gym from "@/config/gym.config";

export default function AboutUs() {
  const [step, setStep] = useState(0);
  return (
    <section className="life-wrap life-section life-split" id="about">
      <div className="life-photo" data-scale="">
        <img src={gym.gallery[0].src} alt={gym.gallery[0].caption} loading="lazy" />
        <a className="life-tour" href="#gallery">See the gym floor <ArrowUpRight /></a>
      </div>
      <div>
        <p className="life-kicker">{gym.name}</p>
        <h2>The change <br /><em>you desire.</em></h2>
        <p className="life-copy" data-reveal="">{gym.story.split(" ").map((word, i) => <span key={i}>{word} </span>)}</p>
        <div className="life-steps">
          {gym.coaching.map(([title, text], i) => (
            <div key={title}>
              <button aria-expanded={step === i} onClick={() => setStep(step === i ? -1 : i)}>
                {title}{step === i ? <Minus /> : <Plus />}
              </button>
              {step === i && <p>{text}</p>}
            </div>
          ))}
        </div>
        <ul className="life-benefits">{gym.facilities.map(item => <li key={item}><Check size={16} />{item}</li>)}</ul>
      </div>
    </section>
  );
}
