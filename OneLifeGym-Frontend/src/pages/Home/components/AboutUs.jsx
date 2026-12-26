import { ArrowUpRight, Check } from "lucide-react";
import gym from "@/config/gym.config";

const aboutLead = "One life. One body. First-time lifters and experienced athletes, training side by side in Sakchi.";

export default function AboutUs() {
  return (
    <section className="life-wrap life-section life-split life-about" id="about">
      <div className="life-photo" data-slide="">
        <img src={gym.gallery[0].src} alt={gym.gallery[0].caption} loading="lazy" />
        <a className="life-tour" href="#gallery">See the gym floor <ArrowUpRight /></a>
      </div>
      <div>
        <p className="life-kicker">{gym.name}</p>
        <h2>The change <br /><em>you desire.</em></h2>
        <p className="life-copy life-about-lead" data-reveal="">
          {aboutLead.split(" ").map((word, i) => <span key={i}>{word} </span>)}
        </p>
        <ol className="life-pillars" aria-label="How coaching starts">
          {gym.coaching.map(([title], i) => (
            <li key={title}>
              <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <strong>{title}</strong>
            </li>
          ))}
        </ol>
        <ul className="life-benefits" aria-label="Facilities">
          {gym.facilities.map(item => (
            <li key={item}><Check size={14} aria-hidden="true" />{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
