import { useState } from "react";
import { ArrowRight, ArrowUpRight, BicepsFlexed, CirclePlus, Dumbbell, Flower2, Minus, Plus, Weight } from "lucide-react";
import gym from "@/config/gym.config";

const featured = [
  ["personal-training", BicepsFlexed, "Work one-to-one with a coach on your form and routine."],
  ["yoga", Flower2, "Improve flexibility and balance with guided sessions."],
  ["fat-loss", Dumbbell, "Combine strength training and cardio with weekly goals."],
  ["conditioning", Weight, "Build stamina with battle ropes, skipping and short intervals."],
].map(([id, icon, summary]) => ({ program: gym.programs.find(item => item.id === id), icon, summary }));

export default function Programs({ initial, onPricing }) {
  const [active, setActive] = useState(initial || gym.programs[0]);
  const [expanded, setExpanded] = useState(Boolean(initial));

  function showProgram(program) {
    setActive(program);
    setExpanded(true);
    requestAnimationFrame(() => {
      const row = document.getElementById(program.id);
      row?.querySelector("button")?.focus({ preventScroll: true });
      row?.scrollIntoView({ block: "center" });
    });
  }

  function togglePrograms(event) {
    if (!expanded) return showProgram(gym.programs[0]);
    const button = event.currentTarget;
    setExpanded(false);
    requestAnimationFrame(() => button.scrollIntoView({ block: "nearest", behavior: "instant" }));
  }

  return (
    <section id="programs">
      <div className="life-wrap life-section">
        <div className="program-heading">
          <p className="life-kicker"><CirclePlus /> Our programs</p>
          <h2>Train for<br />your goal.</h2>
        </div>
        <div className="program-grid">
          {featured.map(({ program, icon, summary }) => {
            const ProgramIcon = icon;
            return (
              <button key={program.id} className={"program-card program-" + program.id}
                aria-controls="program-list" onClick={() => showProgram(program)}>
                <ProgramIcon className="program-icon" aria-hidden="true" />
                <strong>{program.name}</strong>
                <span>{summary}</span>
                {program.id === "personal-training" && <span className="program-details">View details <ArrowRight size={18} /></span>}
              </button>
            );
          })}
          <img className="program-cover" src={gym.programCover} loading="lazy" alt="Barbell training" />
        </div>
        <div id="program-list" className="life-programs" hidden={!expanded}>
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
        <button className="program-more" aria-controls="program-list" aria-expanded={expanded} onClick={togglePrograms}>
          {expanded ? "Show less" : "More programs"} {expanded ? <Minus /> : <ArrowUpRight />}
        </button>
      </div>
    </section>
  );
}
