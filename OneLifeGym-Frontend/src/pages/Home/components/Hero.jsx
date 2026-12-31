import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin, Play } from "lucide-react";
import gym from "@/config/gym.config";
import EquipmentBar from "./EquipmentBar";

const { hero } = gym;

export default function Hero() {
  return (
    <section id="home" aria-label={gym.name}>
      <div className="life-hero">
        <div className="life-art" aria-hidden="true">
          <img src={hero.image} alt="" fetchPriority="high" />
        </div>
        <div className="life-wrap life-stage">
          <div className="life-intro">
            <a href="#contact" className="life-kicker"><MapPin size={16} /> {gym.locality}</a>
            <h1>{hero.headline[0]}<br />{hero.headline[1]}<br /><em>{hero.headline[2]}</em></h1>
          </div>
          <div className="life-offer">
            <p>{hero.intro}</p>
            <div className="life-flex">
              <a href="#membership" className="life-btn">View memberships <ArrowUpRight size={21} /></a>
              <Link to="/gallery" className="life-play"><span><Play size={15} fill="currentColor" /></span> Watch videos</Link>
            </div>
          </div>
        </div>
      </div>
      <EquipmentBar />
    </section>
  );
}
