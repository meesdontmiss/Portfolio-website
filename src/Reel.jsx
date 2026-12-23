import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Maximize, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { films } from "./films";
import { loadFilm } from "./loadFilm";
import { projects } from "./projects";

// The site answers on both names. Streaming films from the other one keeps them off the page's connection.
const site = "misaeldejesus.xyz";
const mirror =
  location.hostname === site ? "https://www." + site : location.hostname === "www." + site ? "https://" + site : "";

const clock = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");

export function Film({ id, name, label, reel = false, sound = true, blocked }) {
  const video = useRef(null);
  const frame = useRef(null);
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [manual, setManual] = useState(null);
  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState(0);
  const path = (reel ? "/reel/" : "/film/") + id;
  // The light 720p file plays in the page. Full screen switches to the 1080p master.
  const [full, setFull] = useState(() => !reel && innerWidth > 900);
  const [src, setSrc] = useState();
  const resume = useRef(null);
  const [reduced, setReduced] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const el = video.current;
    let inView = false;
    function sync() {
      setVisible(inView && !document.hidden);
    }
    function preference() {
      setReduced(motion.matches);
      setManual(null);
    }
    const early = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          early.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    const viewport = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.12;
        sync();
      },
      { threshold: [0, 0.12] },
    );
    early.observe(el);
    viewport.observe(el);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", preference);
    return () => {
      early.disconnect();
      viewport.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", preference);
      el.pause();
    };
  }, []);
  const file = path + (full ? "" : "-sm") + ".mp4";
  // Swap in a fully downloaded copy and carry on from the same moment.
  function replace() {
    loadFilm(file, true).then((next) => {
      const el = video.current;
      if (!el || el.currentSrc === next) return;
      if (el.currentTime) resume.current = { time: el.currentTime, play: !el.paused, muted: el.muted };
      setSrc(next);
    });
  }
  useEffect(() => {
    if (!near) return;
    if (src) replace();
    else setSrc(mirror + file);
  }, [near, file]);
  useEffect(() => {
    if (!visible || blocked || !src || src.startsWith("blob:")) return;
    // Rescue a stream that has gone quiet.
    let quiet = 0;
    let last = -1;
    const timer = setInterval(() => {
      const el = video.current;
      const loaded = el.buffered.length ? el.buffered.end(el.buffered.length - 1) : 0;
      quiet = el.readyState < 3 && loaded === last ? quiet + 1 : 0;
      last = loaded;
      if (quiet < 3) return;
      clearInterval(timer);
      replace();
    }, 700);
    return () => clearInterval(timer);
  }, [visible, blocked, src]);
  useEffect(() => {
    const el = video.current;
    if (!visible || blocked) {
      el.pause();
      el.muted = true;
      setMuted(true);
    } else if (src && (manual ?? !reduced)) {
      el.play().catch(() => {});
    } else el.pause();
  }, [src, visible, blocked, reduced, manual]);

  function toggle() {
    const el = video.current;
    setManual(el.paused);
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  }
  function audio() {
    const el = video.current;
    if (el.muted) {
      document.querySelectorAll("video").forEach((other) => {
        if (other !== el) other.muted = true;
      });
      el.muted = false;
      el.currentTime = 0;
      setManual(true);
      el.play().catch(() => {
        el.muted = true;
      });
    } else el.muted = true;
  }
  function expand() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (frame.current.requestFullscreen) {
      setFull(true);
      frame.current.requestFullscreen().catch(() => {});
    }
    else video.current.webkitEnterFullscreen?.();
  }
  return (
    <div className={"film " + id + "-film"} ref={frame}>
      <video
        ref={video}
        src={src}
        poster={near ? path + ".webp" : undefined}
        muted={muted}
        playsInline
        loop
        preload={visible ? "auto" : near ? "metadata" : "none"}
        aria-label={label}
        onError={() => {
          if (src && !src.startsWith("blob:")) replace();
        }}
        onPlaying={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onLoadedMetadata={(e) => {
          const el = e.target;
          setDuration(el.duration);
          if (!resume.current) return;
          el.currentTime = resume.current.time;
          el.muted = resume.current.muted;
          if (resume.current.play) el.play().catch(() => {});
          resume.current = null;
        }}
        onTimeUpdate={(e) => setTime(e.target.currentTime)}
        onVolumeChange={(e) => setMuted(e.target.muted)}
        onClick={toggle}
        data-art=""
      />
      <div className="transport">
        <button aria-label={(playing ? "Pause " : "Play ") + name} onClick={toggle}>
          {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
        </button>
        <span>
          {clock(time)} / {clock(duration)}
        </span>
        <input
          type="range"
          aria-label={"Seek " + name}
          min="0"
          max={duration || 1}
          step="0.1"
          value={time}
          style={{ "--value": (duration ? (100 * time) / duration : 0) + "%" }}
          onChange={(e) => {
            video.current.currentTime = Number(e.target.value);
            setTime(Number(e.target.value));
          }}
        />
        {sound && (
          <button onClick={audio} aria-label={(muted ? "Play with sound: " : "Mute ") + name}>
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            <span>{muted ? "Play with sound" : "Mute"}</span>
          </button>
        )}
        <button aria-label={"Full screen " + name} onClick={expand}>
          <Maximize size={16} />
        </button>
      </div>
    </div>
  );
}

export default function Reel({ blocked }) {
  if (!films.length) return null;
  return (
    <section className="reel" id="reel" aria-labelledby="reel-title">
      <div className="wrap">
        <div className="section-head arrive">
          <h2 id="reel-title">
            Reel<em>.</em>
          </h2>
          <p>Launch films for products I built. I direct them with AI tools and create the motion in code.</p>
        </div>
        <ol>
          {films.map((film, i) => (
            <li key={film.id} className="arrive" data-project={film.id}>
              <div className="film-caption">
                <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                <h3>
                  {projects.some((p) => p.id === film.id) ? (
                    <a href={"#project-" + film.id}>
                      {film.name} <ArrowUpRight size={20} />
                    </a>
                  ) : (
                    film.name
                  )}
                </h3>
              </div>
              <Film {...film} reel blocked={blocked} />
              <p>{film.line}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
