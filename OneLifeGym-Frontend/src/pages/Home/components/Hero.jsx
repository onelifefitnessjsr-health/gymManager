import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, AudioLines, Bike, Dumbbell, MapPin, Play, VolumeX, X, Weight, Activity } from "lucide-react";
import gym from "@/config/gym.config";

const { hero, equipment } = gym;
const icons = [Weight, Dumbbell, Bike, Activity];
const count = n => String(n).padStart(2, "0");

export default function Hero() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const film = useRef(null);
  const player = useRef(null);
  const music = useRef(null);

  function playFilm() {
    film.current.showModal();
    player.current.play().catch(() => {});
  }

  function toggleMusic() {
    if (playing) music.current.pause();
    else music.current.play().catch(() => setPlaying(false));
  }

  return (
    <section id="home" aria-label={gym.name}>
      <div className="life-hero">
        <div className="life-art" aria-hidden="true">
          <img key={index} className={"slide-" + index} src={hero.photos[index]} alt="" fetchPriority="high" />
        </div>
        <div className="life-wrap life-stage">
          <div className="life-intro">
            <a href="#contact" className="life-kicker"><MapPin size={16} /> {gym.locality}</a>
            <h1 className="max-w-6xl">{hero.headline[0]}<br />{hero.headline[1]} <em>{hero.headline[2]}</em></h1>
            <p>{hero.intro}</p>
            <div className="life-flex">
              <a href="#membership" className="life-btn">View memberships <ArrowUpRight size={21} /></a>
              <button onClick={playFilm} className="life-play"><span><Play size={15} fill="currentColor" /></span> Watch film</button>
            </div>
          </div>
          <div className="life-deck">
            <div className="life-slides" aria-label="Hero photos">
              <button className="life-circle" aria-label="Previous photo" onClick={() => setIndex((index + hero.photos.length - 1) % hero.photos.length)}><ArrowLeft /></button>
              <button className="life-circle" aria-label="Next photo" onClick={() => setIndex((index + 1) % hero.photos.length)}><ArrowRight /></button>
              <span aria-live="polite">{count(index + 1)}</span>
              <div className="life-track"><i style={{ width: ((index + 1) / hero.photos.length * 100) + "%" }} /></div>
              <span>{count(hero.photos.length)}</span>
            </div>
            <audio ref={music} loop preload="none" src={hero.music} onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />
            <button className="life-audio" aria-pressed={playing} onClick={toggleMusic}>
              {playing ? <AudioLines size={18} /> : <VolumeX size={18} />} Sound {playing ? "on" : "off"}
            </button>
          </div>
        </div>
        <dialog ref={film} aria-label="Training film" className="life-dialog" onClose={() => player.current.pause()} onClick={e => { if (e.target === film.current) film.current.close(); }}>
          <button className="life-circle close" onClick={() => film.current.close()} aria-label="Close film"><X /></button>
          <video playsInline controls preload="none" poster={hero.poster} ref={player} src={hero.film} />
        </dialog>
      </div>
      <div className="life-equipment">
        <div className="life-wrap grid-flow-dense">
          {equipment.map(([name, details], i) => {
            const Icon = icons[i];
            return <div className="life-tool" key={name}><Icon strokeWidth={1.6} /><div><h3>{name}</h3><p>{details}</p></div></div>;
          })}
        </div>
      </div>
    </section>
  );
}
