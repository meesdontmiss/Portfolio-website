import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { labels } from "./heroArt";
import { mountHero } from "./heroMotion";
import "./hero.css";

export default function Monogram() {
  const art = useRef(null);
  const field = useRef(null);
  const player = useRef(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const hero = field.current.closest(".hero");
    const engine = mountHero(hero, art.current, field.current, setActive, setPaused);
    player.current = engine;
    return () => {
      engine.destroy();
      player.current = null;
    };
  }, []);

  return (
    <>
      <canvas className="hero-field" ref={field} aria-hidden="true" />
      <div className="monogram" role="group" aria-label="Portfolio artwork">
        <button type="button" className="hero-art" aria-label="Next artwork"
          onClick={() => player.current?.advance()}>
          <canvas ref={art} aria-hidden="true" />
        </button>
        <div className="art-switch">
          {labels.map((label, i) => (
            <button type="button" key={label} aria-label={"Show " + label + " artwork"}
              aria-pressed={active===i} onClick={() => player.current?.select(i)} />
          ))}
          <button type="button" className="art-play" aria-label={paused ? "Play artwork" : "Pause artwork"}
            onClick={() => player.current?.toggle()}>
            {paused ? <Play size={13} fill="currentColor" /> : <Pause size={13} fill="currentColor" />}
          </button>
        </div>
      </div>
    </>
  );
}
