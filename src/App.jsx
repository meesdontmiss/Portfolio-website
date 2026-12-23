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
import { projects } from "./projects";
import { Title, Engineering, CopyEmail } from "./Details";

const email = "dejesusmisael95@gmail.com";
const resume = "/resume/Misael_De_Jesus_AI_Engineer.pdf";
const featured = projects[0];
const imagePath = (id) => "/work/" + id + ".webp";
const matchProject = () =>
  projects.find((project) => location.hash === "#project-" + project.id);
const navigation = [
  ["Featured", "#about"],
  ["Portfolio", "#work"],
  ["Projects", "#projects"],
  ["Experience", "#experience"],
  ["Resume", resume],
];

function Signature() {
  return (
    <a className="signature" href="#home" aria-label="Misael De Jesus home">
      <span>misael.dejesus</span> <img src="/favicon.svg" width="25" height="25" alt="" />
    </a>
  );
}

function Roll({ children }) {
  return (
    <span className="roll">
      <span className="sr-only">{children}</span>
      <span className="letters" aria-hidden="true">
        {[...children].map((letter, index) => (
          <span key={index} style={{ "--letter": index }} data-char={letter}>{letter}</span>
        ))}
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
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (projectButton.current.getAttribute("aria-expanded") === "true") {
        setFlyout(false);
        projectButton.current.focus({ preventScroll: true });
      } else if (menuButton.current.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        menuButton.current.focus({ preventScroll: true });
      }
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
  useEffect(() => {
    if (!open) return;
    const button = menuButton.current;
    nav.current.querySelector(".nav-entry a").focus({preventScroll:true});
    function trap(e) {
      if (e.key !== "Tab") return;
      const first = nav.current.querySelector(".signature");
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        button.focus();
      } else if (!e.shiftKey && document.activeElement === button) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", trap);
    return () => document.removeEventListener("keydown", trap);
  }, [open]);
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
          const link = e.target.closest("a");
          if (link) {
            // A hidden picker link cannot receive focus when the dialog closes.
            // Give the dialog a visible return target before the hash changes.
            if (link.closest(".flyout")) {
              const trigger = open ? menuButton : projectButton;
              trigger.current.focus({ preventScroll: true });
            }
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
        onPointerLeave={(event) => {
          if (event.pointerType !== "mouse" || open) return;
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
                if (e.pointerType === "mouse" && !open) {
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
                    onClick={() => setFlyout((expanded) => !expanded)}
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
                    <a className="preview" href={"#project-" + preview.id}>
                      <figure key={preview.id}>
                        <img src={imagePath(preview.id)} alt="" />
                        <figcaption>{preview.type} <ArrowUpRight size={16} /></figcaption>
                      </figure>
                    </a>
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
            <Roll>Get in touch</Roll><ArrowRight size={15} />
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
  const screens = useRef(null);
  const [slide, setSlide] = useState(0);
  const gallery = [[project.id, project.alt], ...(project.gallery || [])];
  const multiple = gallery.length > 1;
  function move(by) {
    setSlide((n) => (n + by + gallery.length) % gallery.length);
    // Keep the full screen in view below the sticky toolbar, without
    // scrolling the portfolio underneath the dialog.
    const panel = dialog.current;
    const figure = screens.current.getBoundingClientRect();
    const top = panel.querySelector(".case-top").getBoundingClientRect().bottom;
    const bottom = panel.getBoundingClientRect().bottom;
    const offset = Math.min(figure.top - top, Math.max(0, figure.bottom - bottom));
    if (offset) panel.scrollTop += offset;
  }
  useEffect(() => {
    const element = dialog.current;
    const previous = document.activeElement;
    document.body.classList.add("viewing");
    element.showModal();
    element.querySelector(".case-close").focus({ preventScroll: true });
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
        if (multiple && !e.altKey && !e.metaKey && !e.ctrlKey && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
          e.preventDefault();
          move(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <article className="case">
        <div className="case-top">
          <span className="label">{project.type}</span>
          {multiple && (
            <div className="screen-controls" role="group" aria-label="Project screens">
              <button className="circle" onClick={() => move(-1)} aria-label="Previous screen">
                <ChevronLeft />
              </button>
              <span className="label" aria-hidden="true">{slide + 1} / {gallery.length}</span>
              <button className="circle" onClick={() => move(1)} aria-label="Next screen">
                <ChevronRight />
              </button>
            </div>
          )}
          <button
            className="circle case-close"
            aria-label="Close project"
            onClick={requestClose}
          >
            <X />
          </button>
        </div>
        <h2 id="case-heading">{project.fullName ?? project.name}</h2>
        <p>{project.summary}</p>
        <p>{project.detail}</p>
        <figure ref={screens} className={multiple ? "screen-gallery" : undefined}>
          <img
            key={slide}
            src={imagePath(gallery[slide][0])}
            alt={gallery[slide][1]}
          />
          <figcaption>
            <span role={multiple ? "status" : undefined} aria-atomic={multiple}>
              {multiple && <span className="sr-only">Screen {slide + 1} of {gallery.length}. </span>}
              {gallery[slide][1]}
            </span>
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
  const drag = useRef(null);
  const dragged = useRef(false);
  function startDrag(e) {
    dragged.current = false;
    if (!e.isPrimary || e.button !== 0) {
      drag.current = null;
      return;
    }
    drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  }
  function moveDrag(e) {
    const start = drag.current;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    if (!dragged.current) {
      if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - start.y)) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      dragged.current = true;
      e.currentTarget.classList.add("dragging");
    }
    const limit = e.currentTarget.clientWidth;
    e.currentTarget.style.setProperty("--drag", Math.max(-limit, Math.min(limit, dx)) + "px");
  }
  function endDrag(e) {
    const start = drag.current;
    if (!start || start.id !== e.pointerId) return;
    drag.current = null;
    e.currentTarget.classList.remove("dragging");
    e.currentTarget.style.removeProperty("--drag");
    const dx = e.clientX - start.x;
    if (dragged.current && e.type === "pointerup" && Math.abs(dx) > 44)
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
          <Title>Selected projects.</Title>
        </div>
        <a className="outline" href={resume}>
          View resume <ArrowUpRight size={15} />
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
          <span className="label">Project gallery</span>
          <span className="folio label" aria-hidden="true">{String(index+1).padStart(2,"0")} / {String(count).padStart(2,"0")}</span>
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
          role="region"
          aria-label="Project gallery"
          aria-roledescription="carousel"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
              e.preventDefault();
              e.currentTarget.focus({ preventScroll: true });
              step(e.key === "ArrowRight" ? 1 : -1);
            }
          }}
          onDragStart={(e) => e.preventDefault()}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={(e) => {
            // Touch implicitly captures the image first. Its loss event bubbles
            // when the gallery takes over and must not cancel the swipe.
            if (e.target === e.currentTarget) endDrag(e);
          }}
          onClickCapture={(e) => {
            if (e.detail && dragged.current) e.preventDefault();
            dragged.current = false;
          }}
        >
          <div
            className="track"
            style={{ transform: "translateX(calc(" + -position * 100 + "% + var(--drag, 0px)))" }}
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
                    Explore project{" "}
                    <ArrowUpRight size={18} />
                  </a>
                </div>
                <a
                  className={"project-screen " + project.id}
                  href={"#project-" + project.id}
                  aria-label={"Open " + project.name}
                >
                  <img alt={project.alt} src={imagePath(project.id)} loading="lazy" />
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
                <span>AI &amp; full-stack engineer.</span>
              </span>
            </h1>
            <p>
              Chicago, IL<br />LLM agents, voice AI, TypeScript &amp; Node.js
            </p>
            <Action href="#about">Meet BOSS</Action>
          </div>
          <Monogram />
        </section>
        <div className="body-grid">
          <section className="about container" id="about">
            <div className="lead-info">
              <span className="label">Featured project / {featured.type}</span>
              <Title>{featured.name}</Title>
              <RevealText>Talk to an AI character in your browser. He listens, thinks and answers out loud, with speech models running on an ordinary server.</RevealText>
              <div className="lead-links">
                <a className="outline" href={featured.url} target="_blank" rel="noreferrer">
                  Talk to BOSS <ArrowUpRight size={16} />
                </a>
                <a href="#project-boss">Case study <ArrowRight size={16} /></a>
              </div>
            </div>
            <a href={featured.url} target="_blank" rel="noreferrer" className="lead-screen" aria-label="Open BOSS">
              <img src={imagePath(featured.id)} alt={featured.alt} />
            </a>
          </section>
          <Portfolio />
          <Engineering projects={projects} />
          <section id="experience" className="container experience">
            <div>
              <p className="label">Experience</p>
              <Title>Background.</Title>
              <a href={resume} className="outline">
                Read my resume <ArrowUpRight size={16} />
              </a>
            </div>
            <div className="roles">
              <article>
                <span className="label">Independent software projects</span>
                <h3>AI and full-stack development</h3>
                <p>
                  Voice, coding and evidence-checking agents, sandboxing,
                  API integrations and transaction reporting.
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
          <Title>Get in touch.</Title>
          <div className="email-row">
            <a className="email" href={"mailto:" + email}>
              <span>{email}</span> <ArrowUpRight />
            </a>
            <CopyEmail email={email} />
          </div>
          <div className="foot">
            <Signature />
            <a href="https://www.linkedin.com/in/misaeldejesus/" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={15} /></a>
            <a href={resume}>Resume <ArrowUpRight size={15} /></a>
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
