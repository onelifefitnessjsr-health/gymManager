import { useEffect, useRef, useState } from "react";
import { Activity, Bike, ChevronRight, Dumbbell, Weight } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";
import gym from "@/config/gym.config";

const icons = [Weight, Dumbbell, Bike, Activity];

function useMedia(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
}

export default function EquipmentBar() {
  const slider = useRef(null);
  const mobile = useMedia("(max-width: 700px)");
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const items = gym.equipment.map(([name, details], i) => {
    const Icon = icons[i];
    return (
      <div className="life-tool" key={name}>
        <Icon strokeWidth={1.6} aria-hidden="true" />
        <div><h3>{name}</h3><p>{details}</p></div>
      </div>
    );
  });

  return (
    <div className="life-equipment">
      {mobile ? (
        <div className="life-wrap equipment-slider" role="region" aria-label="Gym equipment">
          <Swiper
            onSwiper={instance => { slider.current = instance; }}
            key={String(reduced)}
            modules={[Autoplay]}
            loop
            longSwipesRatio={0.2}
            speed={reduced ? 0 : 320}
            autoplay={reduced ? false : { delay: 4000, disableOnInteraction: false }}
          >
            {items.map(item => <SwiperSlide key={item.key}>{item}</SwiperSlide>)}
          </Swiper>
          <button className="equipment-arrow" aria-label="Next equipment" onClick={() => slider.current.slideNext()}>
            <ChevronRight size={18} aria-hidden="true" />
            <ChevronRight size={24} aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="life-wrap equipment-grid">{items}</div>
      )}
    </div>
  );
}
