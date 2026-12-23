import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  MapPin,
  Menu,
  Play,
  X,
  Copy,
  Check,
} from "lucide-react";
import { projects } from "./projects";
import Crew from "./Crew";
import Voyage from "./Voyage";
import BossWatch from "./BossWatch";
import Reel, { Film } from "./Reel";
import ProjectDialog, { imagePath, useProject } from "./ProjectDialog";
import Monogram from "./Monogram";

const email = "dejesusmisael95@gmail.com";
const resume = "/resume/Misael_De_Jesus_AI_Engineer.pdf";
const linkedin = "https://www.linkedin.com/in/misaeldejesus/";
const [boss, nightcrew, shipcommit, vesta, ...others] = projects;

function Header() {
  const [current, setCurrent] = useState("");
  useEffect(() => {
    const sections = [...document.querySelectorAll("#work,#reel,#nightcrew,#experience,#contact")];
    function read() {
      const active = sections.filter((el) => el.getBoundingClientRect().top < innerHeight * 0.38).at(-1);
      setCurrent(active?.id === "nightcrew" ? "work" : active?.id);
    }
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);
  const [menu, setMenu] = useState(false);
  const [picker, setPicker] = useState(false);
  const [preview, setPreview] = useState(boss);
  const nav = useRef();
  function dismiss() {
    setPicker(false);
    setMenu(false);
  }
  useEffect(() => {
    function outside(e) {
      if (!nav.current.contains(e.target)) dismiss();
      else if (!e.target.closest(".work-nav")) setPicker(false);
    }
    const mobile = matchMedia("(max-width: 720px)");
    mobile.addEventListener("change", dismiss);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      mobile.removeEventListener("change", dismiss);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, []);
  return (
    <header>
      <nav
        ref={nav}
        aria-label="Main navigation"
        data-open={menu}
        onClick={(e) => {
          if (e.target.closest("a")) dismiss();
        }}
        onKeyDown={(e) => {
          if (e.key !== "Escape") return;
          if (picker) {
            setPicker(false);
            nav.current.querySelector(".picker").focus();
          } else if (menu) {
            dismiss();
            nav.current.querySelector(".menu").focus();
          }
        }}
      >
        <a className="signature" href="#top">
          <img width="24" height="24" src="/favicon.svg" alt="" />
          misael.dejesus
        </a>
        <button
          className="menu"
          aria-label={menu ? "Close menu" : "Open menu"}
          aria-expanded={menu}
          aria-controls="links"
          onClick={() => {
            setMenu(!menu);
            setPicker(false);
          }}
        >
          {menu ? <X /> : <Menu />}
        </button>
        <div id="links">
          <div className="work-nav">
            <a aria-current={current === "work" ? "location" : undefined} href="#work">
              Work
            </a>
            <button
              className="picker"
              aria-label="Project menu"
              aria-controls="directory"
              aria-expanded={picker}
              onClick={() => setPicker(!picker)}
            >
              <ChevronDown size={15} />
            </button>
            <div id="directory" hidden={!picker}>
              <div>
                {projects.map((p) => (
                  <a
                    key={p.id}
                    href={"#project-" + p.id}
                    onPointerEnter={() => setPreview(p)}
                    onFocus={() => setPreview(p)}
                  >
                    {p.name} <ArrowUpRight size={15} />
                  </a>
                ))}
              </div>
              {picker && (
                <figure key={preview.id}>
                  <img alt="" src={imagePath(preview.id)} />
                  <figcaption>{preview.type}</figcaption>
                </figure>
              )}
            </div>
          </div>
          <a aria-current={current === "reel" ? "location" : undefined} href="#reel">
            Reel
          </a>
          <a aria-current={current === "experience" ? "location" : undefined} href="#experience">
            Experience
          </a>
          <a href={resume} target="_blank" rel="noreferrer">
            Resume <ArrowUpRight size={14} />
          </a>
        </div>
        <a className="contact-link" href="#contact">
          Contact <ArrowUpRight size={16} />
        </a>
      </nav>
    </header>
  );
}

function Logo({ id }) {
  if (id === "nightcrew") return <img width="28" height="25" src="/vigil.svg" alt="" />;
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
      {id === "boss" && <path fill="#ffca67" d="M9 1h14l-4 7h-6zM13 10h6l4 14-7 7-7-7Z" />}
      {id === "nightshift" && (
        <>
          <path fill="#c5b7ff" d="M2 29 5 5h7L9 29zm17 0 2-17h7l-2 17Z" />
          <path fill="white" d="M5 5h7l14 24h-7Z" />
          <path fill="#ffe09e" d="m25 0 2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" />
        </>
      )}
      {id === "shipcommit" && (
        <path fill="currentColor" d="M5 25 27 3l-5 18-7 1 8-11-10 11-7-9 9 4zM1 30q8-7 15-6l15-1-5 4-12 1z" />
      )}
      {id === "vesta" && (
        <>
          <rect fill="#c9ff0e" width="32" height="32" rx="7" />
          <path fill="#111910" d="m16 3 9 11h-5l7 9H18v4h5v2H9v-2h5v-4H5l7-9H7Z" />
        </>
      )}
    </svg>
  );
}

function Hero({ blocked }) {
  return (
    <>
      <section className="hero" aria-labelledby="title">
        <div className="wrap intro">
          <div className="hero-copy">
            <div className="location mono">
              <MapPin size={15} /> Chicago, IL
            </div>
            <h1 id="title">
              <span>
                <b>Misael De Jesus.</b>
              </span>{" "}
              <span>
                <b>AI engineer.</b>
              </span>
            </h1>
            <p>I build AI agents and the full-stack products around them.</p>
            <div className="actions">
              <a className="action" href="#work">
                <span>View work</span>
                <i>
                  <ArrowDown size={20} />
                </i>
              </a>
              <a className="watch" href="#reel">
                <i>
                  <Play size={14} fill="currentColor" />
                </i>{" "}
                Watch reel
              </a>
            </div>
          </div>
          <Monogram blocked={blocked} />
        </div>
      </section>
      <section className="index" id="work" aria-label="Selected work">
        <div className="wrap">
          <span className="mono">
            Selected work <ArrowDown size={14} />
          </span>
          {projects.slice(0, 5).map((p) => (
            <a key={p.id} className={p.id} href={"#" + p.id}>
              <Logo id={p.id} />
              {p.name}
            </a>
          ))}
        </div>
      </section>
    </>
  );
}

function External({ href, children }) {
  return (
    <a className="outline" href={href} target="_blank" rel="noreferrer">
      {children}
      <ArrowUpRight size={16} />
    </a>
  );
}

function Lead({ project, children, action, number, note }) {
  return (
    <div className="lead arrive">
      <span className="label">
        0{number} &nbsp;/&nbsp; {project.type}
      </span>
      <h2>
        <a href={"#project-" + project.id}>
          {project.name}
          <em>.</em>
        </a>
      </h2>
      <p>{children}</p>
      {note && <p className="note">{note}</p>}
      <div className="actions">
        <External href={project.url + (project === vesta ? "demo" : "")}>{action}</External>
        <a className="details" href={"#project-" + project.id}>
          How it works <ArrowRight size={17} />
        </a>
      </div>
    </div>
  );
}

function Work({ blocked }) {
  return (
    <>
      <section id="boss" className="story" data-project="boss">
        <div className="wrap">
          <div className="spread">
            <Lead project={boss} action="Talk to BOSS" number={1}>
              An AI character with an office, a suit and opinions. Speak to him in your browser and he answers
              out loud.
            </Lead>
            <div className="cinema arrive">
              <Film
                blocked={blocked}
                id="boss"
                name="BOSS"
                label="BOSS looks up from his desk and says, “They said bots would take your job. What if I hired you instead?”"
              />
            </div>
          </div>
          <dl className="facts arrive">
            <div>
              <dt>Hears you</dt>
              <dd>Whisper on the server’s CPU</dd>
            </div>
            <div>
              <dt>Writes the reply</dt>
              <dd>OpenAI’s Responses API</dd>
            </div>
            <div>
              <dt>Speaks</dt>
              <dd>Kokoro on the same CPU</dd>
            </div>
            <div>
              <dt>Checks itself</dt>
              <dd>At startup he speaks a phrase and transcribes it back.</dd>
            </div>
          </dl>
        </div>
      </section>
      <Reel blocked={blocked} />
      <section id="nightcrew" className="story" data-project="nightcrew">
        <div className="wrap">
          <div className="spread">
            <Lead project={nightcrew} action="Visit Nightcrew" number={2}>
              Bug bounties for squads. People and their AI agents pool what they find on a Web3 bounty, then
              split the reward in one Solana transaction.
            </Lead>
            <Crew />
          </div>
          <dl className="facts arrive">
            <div>
              <dt>Pick a bounty</dt>
              <dd>Five platforms in one directory</dd>
            </div>
            <div>
              <dt>Build a squad</dt>
              <dd>Up to four teammates, plus their agents</dd>
            </div>
            <div>
              <dt>Combine the intel</dt>
              <dd>Notes about the same function or address get linked</dd>
            </div>
            <div>
              <dt>Split the reward</dt>
              <dd>Everyone reviews the shares before the lead signs</dd>
            </div>
          </dl>
        </div>
      </section>
      <section id="shipcommit" className="story" data-project="shipcommit">
        <div className="sea" aria-hidden="true" data-art="">
          <div>
            <img src="/shipcommit/sea.webp" width="1672" height="941" alt="" loading="lazy" />
            <img className="ship" src="/shipcommit/ship.webp" width="730" height="720" alt="" loading="lazy" />
          </div>
        </div>
        <div className="wrap">
          <Lead project={shipcommit} action="Visit Ship & Commit" number={3}>
            A Solana launchpad that locks a creator’s token fees until they deliver. Hit a milestone and its share
            unlocks. Miss it and half goes to the holders who voted.
          </Lead>
          <Voyage />
        </div>
      </section>
      <section id="vesta" className="story" data-project="vesta">
        <div className="wrap">
          <div className="spread">
            <Lead project={vesta} action="Play Vesta" number={4}>
              A Web3 game that starts with a quiet yield fund. Walk outside and it turns into a fight for
              survival.
            </Lead>
            <dl className="facts arrive">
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
          <div className="cinema arrive">
            <Film
              blocked={blocked}
              id="vesta"
              name="Vesta gameplay"
              sound={false}
              label="Vesta gameplay through a floor of trading desks, a market hall, the grounds outside and a dark forest with creatures"
            />
          </div>
        </div>
      </section>
    </>
  );
}

function Archive() {
  const [preview, setPreview] = useState(others[0]);
  function tilt(e) {
    if (e.pointerType === "touch") return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width,
      y = (e.clientY - r.top) / r.height;
    el.style.setProperty(
      "--tilt",
      e.type === "pointerleave"
        ? "none"
        : "perspective(1100px) rotateX(" + (0.5 - y) * 9 + "deg) rotateY(" + (x - 0.5) * 11 + "deg)",
    );
  }
  return (
    <section className="archive wrap" aria-labelledby="more">
      <div className="arrive">
        <h2 id="more">
          More work<em>.</em>
        </h2>
      </div>
      <div className="catalog">
        <a
          className="preview"
          aria-label={"Open " + preview.name}
          href={"#project-" + preview.id}
          onPointerMove={tilt}
          onPointerLeave={tilt}
        >
          <img key={preview.id} src={imagePath(preview.id)} loading="lazy" alt={preview.alt} data-art="" />
          <span className="mono">
            {preview.type} <ArrowUpRight size={16} />
          </span>
        </a>
        <ol>
          {others.map((p) => (
            <li key={p.id} id={p.id} className="arrive">
              <a
                href={"#project-" + p.id}
                onPointerEnter={() => setPreview(p)}
                onFocus={() => setPreview(p)}
                data-current={preview === p}
              >
                <img alt="" src={imagePath(p.id)} loading="lazy" data-art="" />
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.line}</p>
                </div>
                <ArrowUpRight />
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Contact() {
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!status) return;
    const timer = setTimeout(() => setStatus(""), 2200);
    return () => clearTimeout(timer);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Copied");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector(".email"));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setStatus("Selected");
    }
  }
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="arrive">
          <span className="label">Contact</span>
          <h2>
            I’m looking for an <em>AI engineering role.</em>
          </h2>
          <p>Chicago, or remote anywhere in the U.S.</p>
          <div className="mail">
            <a className="email" href={"mailto:" + email}>
              {email}
            </a>
            <button className="circle" aria-label="Copy email address" onClick={copy}>
              {status === "Copied" ? <Check size={17} /> : <Copy size={17} />}
              <span role="status">{status}</span>
            </button>
          </div>
          <div className="actions">
            <External href={resume}>Resume</External>
            <External href={linkedin}>LinkedIn</External>
            <a href="#top" className="circle" aria-label="Back to top">
              <ArrowUp size={18} />
            </a>
          </div>
        </div>
        <BossWatch />
      </div>
    </footer>
  );
}

export default function App() {
  const { active, navigate, close } = useProject();
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add("seen");
          observer.unobserve(entry.target);
        }
    });
    document.querySelectorAll(".arrive").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <div onClick={navigate}>
      <a className="skip" href="#work">
        Skip to work
      </a>
      <Header />
      <main id="top">
        <Hero blocked={!!active} />
        <Work blocked={!!active} />
        <Archive />
        <section id="experience" className="wrap" aria-labelledby="background">
          <div className="pitch arrive">
            <h2 id="background">
              Experience<em>.</em>
            </h2>
            <p>
              I take AI products from first idea to live software, and I own the product, design and engineering
              decisions along the way.
            </p>
            <External href={resume}>View resume</External>
          </div>
          <ol>
            <li className="arrive">
              <span className="mono">2025 to now</span>
              <h3>AI products, from idea to live</h3>
              <p>
                Eleven products, built solo. I direct Claude Code and Codex the way a lead directs a team: I set the
                spec, make the design calls and test what comes back.
              </p>
              <ul>
                <li>
                  <b>BOSS</b> Launched a voice agent with speech running on the server’s own CPU, token use tracked on
                  every call and a self-test at startup.
                </li>
                <li>
                  <b>Ship & Commit</b> Designed an AI reviewer that has to prove its verdict. Weak or unverified evidence
                  never counts as an approval.
                </li>
                <li>
                  <b>Nightcrew</b> Put people and AI agents on the same team through an API and MCP, with permissions each
                  member controls.
                </li>
                <li>
                  <b>Vesta</b> Built a real-time 3D world where the server decides movement, combat and loot, so every win
                  has to be earned.
                </li>
              </ul>
            </li>
            <li className="arrive">
              <span className="mono">2019 to now</span>
              <h3>Freelance web designer and developer</h3>
              <p>
                Seven years of leading client projects from the first conversation to launch. I define the requirements,
                present the design options, run the revisions and deliver.
              </p>
              <ul>
                <li>
                  <b>Frugal MacDoogal</b> Took the retail website from client brief to launch.
                </li>
                <li>
                  <b>LGO Hospitality</b> Diagnosed playback problems across its restaurant sites by comparing how they
                  behaved on different devices.
                </li>
              </ul>
            </li>
            <li className="arrive">
              <span className="mono">What I work with</span>
              <dl>
                <div>
                  <dt>AI systems</dt>
                  <dd>
                    LLM agents, structured outputs, prompt-injection defenses, MCP, voice, local models, OpenAI and
                    Anthropic APIs
                  </dd>
                </div>
                <div>
                  <dt>Stack</dt>
                  <dd>
                    TypeScript, Node.js, React, Next.js, Three.js, PostgreSQL, SQLite, Docker, Railway, Vercel
                  </dd>
                </div>
                <div>
                  <dt>Languages</dt>
                  <dd>English and Spanish</dd>
                </div>
              </dl>
            </li>
            <li className="arrive">
              <span className="mono">2018</span>
              <h3>Bachelor’s degree, Visual Communications</h3>
              <p>Southern Illinois University Carbondale</p>
            </li>
          </ol>
        </section>
      </main>
      <Contact />
      {active && <ProjectDialog key={active.id} project={active} onClose={close} />}
    </div>
  );
}
