import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Pause, Play, Volume2, VolumeX } from "lucide-react";
import { projects } from "./projects";
import Nightshift from "./Nightshift";
import Verdict from "./Verdict";
import ProjectDialog, { imagePath } from "./ProjectDialog";

const email = "dejesusmisael95@gmail.com";
const resume = "/resume/Misael_De_Jesus_AI_Engineer.pdf";
const linkedin = "https://www.linkedin.com/in/misaeldejesus/";
const [boss, nightshift, shipcommit, vesta, ...others] = projects;
const matchProject = () => projects.find((project) => location.hash === "#project-" + project.id);

function Mark() {
  return (
    <svg viewBox="8 8 48 48" width="28" height="28" aria-hidden="true">
      <path
        d="M12 47V23a10 10 0 0 1 20 0v24V23a10 10 0 0 1 20 0v24"
        transform="rotate(-10 32 32)"
        stroke="currentColor"
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

function External({ href, children }) {
  return (
    <a className="link" href={href} target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight size={18} strokeWidth={1.75} aria-hidden="true" />
    </a>
  );
}

function Film() {
  const video = useRef(null);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) video.current.play().catch(() => {});
  }, []);
  function toggleSound() {
    const element = video.current;
    if (muted) {
      element.currentTime = 0;
      element.play().catch(() => {});
    }
    setMuted(!muted);
  }
  return (
    <div className="film">
      <video
        ref={video}
        src="/film/boss.mp4"
        poster="/film/boss.webp"
        muted={muted}
        loop
        playsInline
        preload="auto"
        aria-label="BOSS, a robot in a suit, looks up from his desk and says: They said bots would take your job. What if I hired you instead?"
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
      />
      <div className="film-controls">
        <button type="button" onClick={toggleSound}>
          {muted ? <VolumeX size={18} strokeWidth={1.75} /> : <Volume2 size={18} strokeWidth={1.75} />}
          <span>{muted ? "Play with sound" : "Mute"}</span>
        </button>
        <button
          type="button"
          aria-label={paused ? "Play film" : "Pause film"}
          onClick={() => (paused ? video.current.play() : video.current.pause())}
        >
          {paused ? <Play size={18} strokeWidth={1.75} /> : <Pause size={18} strokeWidth={1.75} />}
        </button>
      </div>
    </div>
  );
}

function Gameplay() {
  const video = useRef(null);
  const stopped = useRef(matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [paused, setPaused] = useState(true);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.current.pause();
      else if (!stopped.current) video.current.play().catch(() => {});
    });
    const early = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        video.current.preload = "auto";
        early.disconnect();
      },
      { rootMargin: "200% 0px" },
    );
    observer.observe(video.current);
    early.observe(video.current);
    return () => {
      observer.disconnect();
      early.disconnect();
    };
  }, []);
  function toggle() {
    stopped.current = !paused;
    if (paused) video.current.play().catch(() => {});
    else video.current.pause();
  }
  return (
    <div className="film">
      <video
        ref={video}
        src="/film/vesta.mp4"
        poster="/film/vesta.webp"
        muted
        loop
        playsInline
        preload="none"
        aria-label="Vesta gameplay: a floor of trading desks, a market hall, the grounds outside and a dark forest with creatures"
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
      />
      <div className="film-controls">
        <button type="button" aria-label={paused ? "Play gameplay" : "Pause gameplay"} onClick={toggle}>
          {paused ? <Play size={18} strokeWidth={1.75} /> : <Pause size={18} strokeWidth={1.75} />}
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState(matchProject);
  const previousSection = useRef(matchProject() ? "" : location.hash);
  useEffect(() => {
    function sync() {
      const next = matchProject();
      if (!next) previousSection.current = location.hash;
      setActive(next);
    }
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  function close() {
    history.replaceState(null, "", location.pathname + location.search + previousSection.current);
    setActive(undefined);
  }
  return (
    <>
      <a className="skip" href="#work">
        Skip to work
      </a>
      <header className="wrap">
        <a href="#top" className="name">
          <Mark /> Misael De Jesus
        </a>
        <nav aria-label="Main navigation">
          <a href="#work">Work</a>
          <a href="#experience">Experience</a>
          <a href={resume}>Resume</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="top">
        <section className="intro wrap">
          <h1>
            <span>Misael De Jesus builds AI agents</span> <span>and the products around them</span>
          </h1>
        </section>

        <section id="work" aria-labelledby="boss">
          <Film />
          <div className="project wrap">
            <div>
              <h2 id="boss">BOSS</h2>
              <p>
                An AI character with an office, a suit and opinions. Speak to him in your browser and he
                answers out loud.
              </p>
              <div className="actions">
                <External href={boss.url}>Talk to BOSS</External>
                <a className="link" href="#project-boss">
                  How it works
                </a>
              </div>
            </div>
            <dl className="facts">
              <div>
                <dt>Hears you</dt>
                <dd>Whisper, on the server’s own CPU</dd>
              </div>
              <div>
                <dt>Writes the reply</dt>
                <dd>OpenAI’s Responses API</dd>
              </div>
              <div>
                <dt>Speaks</dt>
                <dd>Kokoro, on the same CPU</dd>
              </div>
              <div>
                <dt>Checks itself</dt>
                <dd>At startup he says a test phrase and transcribes it back</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="night" aria-labelledby="nightshift">
          <div className="project wrap">
            <div>
              <h2 id="nightshift">Nightshift</h2>
              <p>
                A coding agent that tests its own work. When a check fails, it reads the wrong answer and
                tries again, up to three rounds.
              </p>
              <p className="quiet">
                This is a real run from December 22, 2026. The model is Qwen2.5-Coder, hosted inside the app.
              </p>
              <div className="actions">
                <External href={nightshift.url}>Give it a task</External>
                <a className="link" href="#project-nightshift">
                  How it works
                </a>
              </div>
            </div>
            <Nightshift />
          </div>
        </section>

        <section className="ship" aria-labelledby="shipcommit">
          <div className="project wrap">
            <div>
              <h2 id="shipcommit">Ship &amp; Commit</h2>
              <p>
                An agent that checks whether a project kept its promise, using GitHub, the web and the Solana
                blockchain.
              </p>
              <p className="quiet">
                The model alone can’t approve anything. These controls run the project’s own rule, so try to
                get an approval.
              </p>
              <div className="actions">
                <External href={shipcommit.url}>Visit Ship &amp; Commit</External>
                <a className="link" href="#project-shipcommit">
                  How it works
                </a>
              </div>
            </div>
            <Verdict />
          </div>
        </section>

        <section aria-labelledby="vesta">
          <Gameplay />
          <div className="project wrap">
            <div>
              <h2 id="vesta">Vesta</h2>
              <p>
                A web3 game that opens as a quiet yield fund. Then you walk outside, and it turns out to be about
                something else.
              </p>
              <div className="actions">
                <External href={vesta.url + "demo"}>Play the demo</External>
                <a className="link" href="#project-vesta">
                  How it works
                </a>
              </div>
            </div>
            <dl className="facts">
              <div>
                <dt>The world</dt>
                <dd>Real-time 3D in the browser, with every model built in code</dd>
              </div>
              <div>
                <dt>The game</dt>
                <dd>Fund building, crafting, survival, PvP and a player market</dd>
              </div>
              <div>
                <dt>Fair play</dt>
                <dd>The server decides movement, combat reach and loot</dd>
              </div>
              <div>
                <dt>To play</dt>
                <dd>No wallet, no sign-up</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="more wrap" aria-labelledby="more">
          <h2 id="more">More work</h2>
          <div className="grid">
            {others.map((project) => (
              <a key={project.id} href={"#project-" + project.id}>
                <img src={imagePath(project.id)} alt="" loading="lazy" width="1440" height="900" />
                <h3>{project.name}</h3>
                <p>{project.line}</p>
              </a>
            ))}
          </div>
        </section>

        <section id="experience" className="experience wrap" aria-labelledby="background">
          <h2 id="background">Experience</h2>
          <ol>
            <li>
              <span>2025 to now</span>
              <h3>AI and full-stack products</h3>
              <p>
                Eleven products, built solo. I direct Claude Code, Codex and Cursor the way a lead directs a team: I
                set the spec, make the design calls and test what comes back.
              </p>
            </li>
            <li>
              <span>2019 to now</span>
              <h3>Freelance web design and development</h3>
              <p>
                Built the Frugal MacDoogal retail site and fixed playback problems on LGO Hospitality’s
                restaurant sites.
              </p>
            </li>
            <li>
              <span>2018</span>
              <h3>Bachelor’s in Visual Communications</h3>
              <p>Southern Illinois University Carbondale.</p>
            </li>
          </ol>
        </section>
      </main>

      <footer id="contact">
        <div className="wrap">
          <div>
            <h2>I’m looking for an AI engineering role</h2>
            <p>Chicago, or remote anywhere in the U.S.</p>
            <a className="email" href={"mailto:" + email}>
              {email}
            </a>
            <div className="actions">
              <a className="link" href={resume}>
                Resume
              </a>
              <External href={linkedin}>LinkedIn</External>
            </div>
          </div>
          <img src="/film/boss-cutout.webp" alt="" width="1098" height="1370" loading="lazy" />
        </div>
      </footer>
      {active && <ProjectDialog key={active.id} project={active} onClose={close} />}
    </>
  );
}
