import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  AudioLines,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
} from "lucide-react";
import Monogram from "./Monogram";
import Instrument from "./Instrument";
import { projects } from "./projects";
import "./instrument.css";

const email = "dejesusmisael95@gmail.com";
const resume = "/resume/Misael_De_Jesus_Creative_Technologist.pdf";
const imagePath = (id) => "/work/" + id + ".webp";
const matchProject = () =>
  projects.find((project) => location.hash === "#project-" + project.id);
const navigation = [
  ["Portfolio", "#work"],
  ["About", "#about"],
  ["Projects", "#projects"],
  ["Experience", "#experience"],
  ["Résumé", resume],
];

function Signature() {
  return (
    <a className="signature" href="#home" aria-label="Misael De Jesus home">
      misael.dejesus <i aria-hidden="true">m</i>
    </a>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > innerHeight * 0.55);
    const escape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", escape);
    };
  }, []);
  return (
    <header className={scrolled ? "scrolled" : ""}>
      <div className="mobile-logo">
        <Signature />
      </div>
      <nav className={open ? "expanded" : ""} aria-label="Main navigation">
        <Signature />
        <div className="links" id="navigation" onClick={() => setOpen(false)}>
          {navigation.map(([name, url]) => (
            <a key={name} href={url}>
              {name}
              {url === resume && <ArrowUpRight size={13} />}
            </a>
          ))}
          <a className="contact-link" href="#contact">
            Get in touch
          </a>
        </div>
        <button
          className="menu"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>
    </header>
  );
}
function Action({ href, children }) {
  return (
    <a className="action" href={href}>
      <span>{children}</span>
      <i>
        <ArrowRight size={18} />
      </i>
    </a>
  );
}

function ProjectDialog({ project, onClose }) {
  const dialog = useRef(null);
  const [slide, setSlide] = useState(0);
  const gallery = [[project.id, project.alt], ...(project.gallery || [])];
  const move = (by) =>
    setSlide((n) => (n + by + gallery.length) % gallery.length);
  useEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement;
    document.body.classList.add("viewing");
    element.showModal();
    return () => {
      element.close();
      document.body.classList.remove("viewing");
      previous?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="case-heading"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === dialog.current) onClose();
      }}
      onKeyDown={(e) => {
        if (gallery.length > 1 && ["ArrowLeft", "ArrowRight"].includes(e.key))
          move(e.key === "ArrowLeft" ? -1 : 1);
      }}
    >
      <article className="case">
        <div className="case-top">
          <span className="label">{project.type}</span>
          <button
            className="circle"
            aria-label="Close project"
            onClick={onClose}
          >
            <X />
          </button>
        </div>
        <h2 id="case-heading">{project.name}</h2>
        <p>{project.summary}</p>
        <p>{project.detail}</p>
        {project.id === "soundlab" && (
          <div className="player">
            <Instrument />
          </div>
        )}
        <figure>
          <img src={imagePath(gallery[slide][0])} alt={gallery[slide][1]} />
          <figcaption>
            <span>{gallery[slide][1]}</span>
            {gallery.length > 1 && (
              <div className="controls">
                <button
                  className="circle"
                  onClick={() => move(-1)}
                  aria-label="Previous screen"
                >
                  <ChevronLeft />
                </button>
                <button
                  className="circle"
                  onClick={() => move(1)}
                  aria-label="Next screen"
                >
                  <ChevronRight />
                </button>
              </div>
            )}
          </figcaption>
        </figure>
        <div className="case-end">
          <p>{project.tools}</p>
          {project.url && (
            <a
              className="outline"
              href={project.url}
              target="_blank"
              rel="noreferrer"
            >
              Visit site <ArrowUpRight size={15} />
            </a>
          )}
        </div>
      </article>
    </dialog>
  );
}

function Portfolio() {
  const [index, setIndex] = useState(0);
  const project = projects[index];
  const step = (delta) =>
    setIndex((n) => (n + delta + projects.length) % projects.length);
  return (
    <section id="work" className="portfolio">
      <div className="container portfolio-title">
        <div>
          <p className="label">Portfolio</p>
          <h2>Selected projects.</h2>
        </div>
        <a className="outline" href={resume}>
          View résumé <ArrowUpRight size={15} />
        </a>
      </div>
      <div className="brands container">
        {projects.map(({ name, Icon, id }, i) => (
          <a
            key={id}
            className={"brand " + id}
            href={"#project-" + id}
            onFocus={() => setIndex(i)}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setIndex(i);
            }}
          >
            <Icon aria-hidden="true" strokeWidth={2.4} />
            {name}
          </a>
        ))}
      </div>
      <div id="projects" className="container">
        <div className="feature-head">
          <span className="label">Inside the projects</span>
          <div className="controls">
            <button
              className="circle"
              aria-label="Previous project"
              onClick={() => step(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              className="circle"
              aria-label="Next project"
              onClick={() => step(1)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
        <article className="feature" key={project.id} aria-live="polite">
          <div className="feature-copy">
            <p className="label">
              {project.name} / {project.type}
            </p>
            <h3>{project.headline}</h3>
            <p>{project.summary}</p>
            <a href={"#project-" + project.id}>
              {project.id === "soundlab"
                ? "Play the instrument"
                : "Explore project"}{" "}
              <ArrowUpRight size={18} />
            </a>
          </div>
          <a
            className={"project-screen " + project.id}
            href={"#project-" + project.id}
            aria-label={"Open " + project.name}
          >
            <img alt={project.alt} src={imagePath(project.id)} />
          </a>
        </article>
      </div>
    </section>
  );
}

export default function App() {
  const [active, setActive] = useState(matchProject);
  useEffect(() => {
    function sync() {
      setActive(matchProject());
    }
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  function close() {
    history.replaceState(
      null,
      "",
      location.pathname + location.search + "#work",
    );
    setActive(undefined);
  }
  return (
    <>
      <a className="skip" href="#work">
        Skip to portfolio
      </a>
      <Header />
      <main>
        <section className="hero" id="home">
          <div className="hero-copy">
            <h1>
              Misael De Jesus.
              <br />
              Product engineer.
            </h1>
            <p>
              I’m a Chicago-based developer building web apps, from a game
              marketplace to a sound studio you can play in your browser.
            </p>
            <Action href="#work">View my work</Action>
          </div>
          <Monogram />
        </section>
        <div className="body-grid">
          <section className="about container" id="about">
            <p>
              <span className="initial">I</span> started with a question from my
              own music sessions. Could I shape a sound, play it, and export it
              without switching tools?
            </p>
            <p>
              That became <a href="#project-soundlab">SoundLab</a>. Try a patch,
              turn up the brightness, and play the same note again.
            </p>
            <a className="outline" href="#project-soundlab">
              Play SoundLab <AudioLines size={16} />
            </a>
          </section>
          <Portfolio />
          <section id="experience" className="container experience">
            <div>
              <p className="label">Experience</p>
              <h2>How I work.</h2>
              <a href={resume} className="outline">
                Read my résumé <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="roles">
              <article>
                <span className="label">Independent software projects</span>
                <h3>Product engineering</h3>
                <p>
                  I build interfaces in React and TypeScript, write Node.js
                  services, and model data in PostgreSQL and SQLite.
                </p>
              </article>
              <article>
                <span className="label">Freelance since 2019</span>
                <h3>Creative technology</h3>
                <p>
                  My background in production taught me to work from a brief,
                  make decisions about timing and interaction, and deliver work
                  across formats.
                </p>
              </article>
            </div>
          </section>
        </div>
      </main>
      <footer id="contact">
        <div className="container">
          <p className="label">Chicago, IL & remote</p>
          <h2>Get in touch.</h2>
          <a className="email" href={"mailto:" + email}>
            {email} <ArrowUpRight />
          </a>
          <div className="foot">
            <Signature />
            <a href="#home" aria-label="Back to top">
              <ArrowUp />
            </a>
          </div>
        </div>
      </footer>
      {active && (
        <ProjectDialog key={active.id} project={active} onClose={close} />
      )}
    </>
  );
}
