import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Pause, Play, Building2 } from "lucide-react";
import { labels } from "./heroArt";
import { mountHero } from "./heroMotion";

const destinations = ["#work", "#project-boss", "#project-vesta", "#project-nightcrew", "#contact"];
const thumbnails = ["/favicon.svg", "/film/boss-cutout.webp", "/work/vesta.webp", "/night-stag.webp"];

export default function Monogram({ blocked }) {
  const art = useRef(null);
  const field = useRef(null);
  const player = useRef(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const hero = field.current.closest(".hero");
    player.current = mountHero(hero, art.current, field.current, setActive, setPaused);
    return () => player.current.destroy();
  }, []);
  useEffect(() => player.current.block(blocked), [blocked]);

  function keydown(e) {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key) || e.altKey || e.metaKey) return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowLeft" ? -1 : 1) + labels.length) % labels.length;
    player.current.select(next);
    e.currentTarget.querySelectorAll("[aria-pressed]")[next].focus({ preventScroll: true });
  }
  const action = !active ? "View work" : active === 4 ? "Get in touch" : "Explore " + labels[active];
  return (
    <>
      <canvas className="hero-field" ref={field} aria-hidden="true" />
      <div className="monogram" role="group" aria-label="Portfolio scenes" onKeyDown={keydown}>
        <a className="hero-art" href={destinations[active]} aria-label={action}>
          <canvas ref={art} aria-hidden="true" data-art="" />
          {!!active && (
            <span key={active}>
              {action} <ArrowUpRight size={16} />
            </span>
          )}
        </a>
        <div className="art-switch">
          {labels.map((label, i) => (
            <button
              key={label}
              aria-label={"Show " + label + " scene"}
              title={label}
              aria-pressed={active === i}
              onClick={() => player.current.select(i)}
            >
              <i>{i === 4 ? <Building2 size={21} /> : <img src={thumbnails[i]} alt="" />}</i>
            </button>
          ))}
          <button
            className="art-play"
            aria-label={paused ? "Play scenes" : "Pause scenes"}
            onClick={() => player.current.toggle()}
          >
            {paused ? <Play size={15} fill="currentColor" /> : <Pause size={15} fill="currentColor" />}
          </button>
        </div>
      </div>
    </>
  );
}
