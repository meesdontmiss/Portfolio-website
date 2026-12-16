import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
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
const resume = "/resume/Misael_De_Jesus_Full_Stack_Web_Engineer.pdf";
const featured = projects[0];
const imagePath = (id) => "/work/" + id + ".webp";
const matchProject = () =>
  projects.find((project) => location.hash === "#project-" + project.id);
const navigation = [
  ["Featured", "#about"],
  ["Portfolio", "#work"],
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

function Roll({ children }) {
  return (
    <span className="roll">
      <span>
        {children}
        <span aria-hidden="true">{children}</span>
      </span>
    </span>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [flyout, setFlyout] = useState(false);
  const [preview, setPreview] = useState(projects[0]);
  const [scrolled, setScrolled] = useState(false);
  const nav = useRef(null);
  const menuButton = useRef(null);
  const projectButton = useRef(null);
  const dismiss = () => {
    setOpen(false);
    setFlyout(false);
  };
  useEffect(() => {
    const onScroll = () => setScrolled(scrollY > innerHeight * 0.48);
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      if (menuButton.current.getAttribute("aria-expanded") === "true")
        menuButton.current.focus();
      if (projectButton.current.getAttribute("aria-expanded") === "true")
        projectButton.current.focus();
      dismiss();
    };
    const outside = (event) => {
      if (!nav.current.contains(event.target)) dismiss();
    };
    const mobile = matchMedia("(max-width:760px)");
    onScroll();
    mobile.addEventListener("change", dismiss);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", outside);
    return () => {
      mobile.removeEventListener("change", dismiss);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", outside);
    };
  }, []);
  function highlight(event) {
    const el = event.currentTarget;
    nav.current.style.setProperty("--highlight-x", el.offsetLeft + "px");
    nav.current.style.setProperty("--highlight-width", el.offsetWidth + "px");
    nav.current.style.setProperty("--highlight-opacity", 1);
  }
  function clearHighlight() {
    nav.current.style.setProperty("--highlight-opacity", 0);
  }
  return (
    <header className={scrolled ? "scrolled" : ""}>
      <div className="mobile-logo">
        <Signature />
      </div>
      <div className="veil" data-open={open} aria-hidden="true" />
      <nav
        ref={nav}
        className={open ? "expanded" : ""}
        aria-label="Main navigation"
        onClick={(e) => {
          if (e.target.closest("a")) {
            dismiss();
            clearHighlight();
          }
        }}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) {
            dismiss();
            clearHighlight();
          }
        }}
        onPointerLeave={() => {
          if (!nav.current.querySelector(".flyout:focus-within"))
            setFlyout(false);
          clearHighlight();
        }}
      >
        <Signature />
        <div className="links" id="navigation">
          <span className="highlight" aria-hidden="true" />
          {navigation.map(([name, url]) => (
            <div
              key={name}
              className="nav-entry"
              onFocus={(e) => {
                highlight(e);
                if (url !== "#projects") setFlyout(false);
              }}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") {
                  highlight(e);
                  setFlyout(
                    url === "#projects" &&
                      !e.target.closest(".picker") &&
                      !matchMedia("(max-width:760px)").matches,
                  );
                }
              }}
            >
              <a href={url}>
                <Roll>{name}</Roll>
                {url === resume && <ArrowUpRight size={13} />}
              </a>
              {url === "#projects" && (
                <>
                  <button
                    ref={projectButton}
                    className="picker"
                    aria-controls="picker"
                    aria-expanded={flyout}
                    aria-label="Project menu"
                    onClick={() => setFlyout(!flyout)}
                  >
                    <ChevronDown size={14} />
                  </button>
                  <div
                    id="picker"
                    className="flyout"
                    inert={!flyout}
                    data-open={flyout}
                  >
                    <div className="project-picker">
                      {projects.map((project) => (
                        <a
                          key={project.id}
                          href={"#project-" + project.id}
                          onPointerEnter={() => setPreview(project)}
                          onFocus={() => setPreview(project)}
                        >
                          <project.Icon size={18} />
                          {project.name}
                          <ArrowUpRight size={15} />
                        </a>
                      ))}
                    </div>
                    <figure key={preview.id}>
                      <img src={imagePath(preview.id)} alt="" />
                      <figcaption>{preview.type}</figcaption>
                    </figure>
                  </div>
                </>
              )}
            </div>
          ))}
          <a
            className="contact-link"
            href="#contact"
            onPointerEnter={() => {
              clearHighlight();
              setFlyout(false);
            }}
          >
            <Roll>Get in touch</Roll>
          </a>
        </div>
        <button
          className="menu"
          ref={menuButton}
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
      <span className="action-label">
        <Roll>{children}</Roll>
      </span>
      <i>
        <ArrowRight size={18} />
      </i>
    </a>
  );
}

function RevealText({ children }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    const words = Array.from(node.children);
    let frame;
    function paint() {
      const rect = node.getBoundingClientRect();
      const progress =
        (innerHeight * 0.94 - rect.top) / (innerHeight * 0.28 + rect.height);
      for (let i = 0; i < words.length; i++) {
        const state = (words.length + 5) * progress - i;
        const phase =
          state > 5
            ? "read"
            : state > 2
              ? "bright"
              : state > 0
                ? "accent"
                : "waiting";
        if (words[i].dataset.phase !== phase) words[i].dataset.phase = phase;
      }
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    }
    paint();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return (
    <p ref={ref} className="reading">
      {children.split(" ").map((word, i) => (
        <React.Fragment key={i}>
          {i > 0 && " "}
          <span>{word}</span>
        </React.Fragment>
      ))}
    </p>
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
  function requestClose(event) {
    event?.preventDefault();
    const element = dialog.current;
    if (element.classList.contains("closing")) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    element.classList.add("closing");
    const exit = element.animate(
      [
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(16px)" },
      ],
      { duration: 160, easing: "ease-in", fill: "both" },
    );
    exit.finished.then(
      () => {
        if (element.open) onClose();
      },
      () => {},
    );
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="case-heading"
      onCancel={requestClose}
      onClick={(e) => {
        if (e.target === dialog.current) requestClose(e);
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
            onClick={requestClose}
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
          <img
            key={slide}
            src={imagePath(gallery[slide][0])}
            alt={gallery[slide][1]}
          />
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
  const [{ position, from }, setSlide] = useState({ position: 0, from: 0 });
  const count = projects.length;
  const index = ((position % count) + count) % count;
  // Keep adjacent slides one step away, including the last-to-first boundary.
  function nearestSlot(i, center = position) {
    return i + count * Math.round((center - i) / count);
  }
  function select(i) {
    if (index !== i) setSlide({ position: nearestSlot(i), from: position });
  }
  const touch = useRef(null);
  function touchEnd(event) {
    const start = touch.current;
    touch.current = null;
    if (!start || event.changedTouches.length !== 1) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.5)
      step(dx < 0 ? 1 : -1);
  }
  const project = projects[index];
  const step = (delta) =>
    setSlide(({ position }) => ({
      position: position + delta,
      from: position,
    }));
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
            onClick={() => select(i)}
          >
            <Icon aria-hidden="true" strokeWidth={2.4} />
            <Roll>{name}</Roll>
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
        <div
          className="slides"
          onTouchStart={(e) => {
            touch.current = e.touches.length === 1 ? e.touches[0] : null;
          }}
          onTouchEnd={touchEnd}
          onTouchCancel={() => {
            touch.current = null;
          }}
        >
          <div
            className="track"
            style={{ transform: "translateX(" + -position * 100 + "%)" }}
          >
            {projects.map((project, i) => (
              <article
                className="feature"
                key={project.id}
                style={{
                  transform:
                    "translateX(" +
                    (nearestSlot(i, (position + from) / 2) - i) * 100 +
                    "%)",
                }}
                inert={i !== index}
                aria-hidden={i !== index}
              >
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
            ))}
          </div>
        </div>
        <div className="pagination" aria-label="Select a project">
          {projects.map((item, i) => (
            <button
              key={item.id}
              aria-label={"Show " + item.name}
              aria-pressed={index === i}
              onClick={() => select(i)}
            />
          ))}
          <span className="sr-only" aria-live="polite">
            {project.name}
          </span>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [active, setActive] = useState(matchProject);
  const previousSection = useRef(matchProject() ? "#work" : location.hash);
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
    history.replaceState(
      null,
      "",
      location.pathname + location.search + previousSection.current,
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
              <span className="line">
                <span>Misael De Jesus.</span>
              </span>{" "}
              <span className="line">
                <span>Full-stack engineer.</span>
              </span>
            </h1>
            <p>
              Chicago, IL · React, TypeScript, Node.js and PostgreSQL
            </p>
            <Action href="#about">View Foundry</Action>
          </div>
          <Monogram />
        </section>
        <div className="body-grid">
          <section className="about container" id="about">
            <div className="lead-info">
              <span className="label">Featured project / Game marketplace</span>
              <h2>{featured.name}</h2>
              <RevealText>A storefront for independent games with a searchable catalog, personal libraries and a publishing dashboard for studios.</RevealText>
              <div className="lead-links">
                <a className="outline" href={featured.url} target="_blank" rel="noreferrer">
                  Visit Foundry <ArrowUpRight size={16} />
                </a>
                <a href="#project-foundry">Case study <ArrowRight size={16} /></a>
              </div>
            </div>
            <a href={featured.url} target="_blank" rel="noreferrer" className="lead-screen" aria-label="Open the Foundry store">
              <img src={imagePath(featured.id)} alt={featured.alt} />
            </a>
          </section>
          <Portfolio />
          <section id="experience" className="container experience">
            <div>
              <p className="label">Experience</p>
              <h2>Background.</h2>
              <a href={resume} className="outline">
                Read my résumé <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="roles">
              <article>
                <span className="label">Independent software projects</span>
                <h3>Full-stack development</h3>
                <p>
                  Developer tools, API integrations, transaction reporting and
                  data import workflows.
                </p>
              </article>
              <article>
                <span className="label">Freelance since 2019</span>
                <h3>Web design and development</h3>
                <p>
                  Client websites, responsive interfaces and cross-browser
                  support for retail and hospitality businesses.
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
