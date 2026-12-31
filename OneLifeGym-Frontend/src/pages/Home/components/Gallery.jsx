import { useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import gym from "@/config/gym.config";

const photos = gym.gallery;

export default function Gallery() {
  const { pathname } = useLocation();
  const entrance = pathname === "/gallery" ? " route-enter" : "";
  const [current, setCurrent] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const dialog = useRef(null);

  function change(step) {
    setCurrent(i => (i + step + photos.length) % photos.length);
  }

  return (
    <section className="life-section life-wrap" id="gallery">
      <div className={"life-heading" + entrance}>
        <div><p className="life-kicker">Gallery</p><h2>Inside <em>{gym.shortName}.</em></h2></div>
        <button className="life-outline" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}>
          {expanded ? "Show fewer photos" : "View all " + photos.length + " photos"} <ArrowRight size={18} />
        </button>
      </div>
      <div className={"life-gallery-videos" + entrance}>
        <video controls playsInline preload="none" poster={gym.hero.poster} src={gym.hero.film} aria-label="Gym highlights" />
        <video controls playsInline preload="none" poster={gym.hero.visitPoster} src={gym.hero.visitFilm} aria-label="A training session on the gym floor" />
      </div>
      <div className="life-gallery grid-flow-dense">
        {photos.slice(0, expanded ? photos.length : 6).map(({ src, caption }, i) => (
          <button key={src} onClick={() => { setCurrent(i); dialog.current.showModal(); }}>
            <img src={src} alt="" loading="lazy" /><span>{caption}</span>
          </button>
        ))}
      </div>
      <dialog ref={dialog} className="life-dialog" aria-label="Gym photos"
        onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}
        onKeyDown={event => {
          if (event.key === "ArrowLeft") change(-1);
          if (event.key === "ArrowRight") change(1);
        }}>
        <button className="life-circle close" aria-label="Close gallery" onClick={() => dialog.current.close()}><X /></button>
        <img src={photos[current].src} alt={photos[current].caption} loading="lazy" />
        <div className="life-caption">
          <button className="life-circle" aria-label="Previous image" onClick={() => change(-1)}><ArrowLeft /></button>
          <span aria-live="polite">{current + 1} / {photos.length} · {photos[current].caption}</span>
          <button className="life-circle" aria-label="Next image" onClick={() => change(1)}><ArrowRight /></button>
        </div>
      </dialog>
    </section>
  );
}
