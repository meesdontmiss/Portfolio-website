import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ArrowLeft, ArrowUpRight, X } from "lucide-react";
import { projects } from "./projects";

export const imagePath = (id) => "/work/" + id + ".webp";
const matchProject = () => projects.find((p) => location.hash === "#project-" + p.id);
const ratio = (id) =>
  id.startsWith("horizon")
    ? "1440/936"
    : id.startsWith("shipcommit")
      ? "16/9"
      : id === "goodneighbor"
        ? "1440/1100"
        : "8/5";

// Keep the page mounted, including the current scene, playback and control state.
export function useProject() {
  const [active, setActive] = useState(matchProject);
  const origin = useRef({});
  const passage = useRef();
  function change(next) {
    passage.current?.skipTransition();
    const { art, trigger, y } = origin.current;
    const update = () => {
      if (next !== matchProject()) return;
      flushSync(() => setActive(next));
      if (!next && trigger) {
        window.scrollTo({ top: y, behavior: "instant" });
        trigger.focus({ preventScroll: true });
      }
    };
    if (
      !document.startViewTransition ||
      document.hidden ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      update();
      return;
    }
    const root = document.documentElement;
    root.dataset.passage = next ? "in" : "out";
    const screen = () => document.querySelector("dialog .case-screen");
    const from = next ? art : screen();
    if (from) from.style.viewTransitionName = "artwork";
    let to;
    const tx = document.startViewTransition(() => {
      if (next !== matchProject()) return;
      from?.style.removeProperty("view-transition-name");
      update();
      to = next ? screen() : art;
      if (to) to.style.viewTransitionName = "artwork";
    });
    passage.current = tx;
    tx.ready.catch(() => {});
    tx.finished.finally(() => {
      if (from && from !== document.querySelector("dialog .case-screen"))
        from.style.removeProperty("view-transition-name");
      if (passage.current !== tx) return;
      to?.style.removeProperty("view-transition-name");
      delete root.dataset.passage;
    });
  }
  useEffect(() => {
    function sync() {
      if (matchProject() || document.querySelector("dialog[open]")) change(matchProject());
    }
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  function navigate(event) {
    const link = event.target.closest('a[href^="#project-"]');
    if (
      !link ||
      event.defaultPrevented ||
      event.button ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey
    )
      return;
    event.preventDefault();
    const trigger = link.closest("nav")
      ? document.querySelector(matchMedia("(max-width:720px)").matches ? ".menu" : ".picker")
      : link;
    let art = link.querySelector("[data-art]") || link.closest("[data-project]")?.querySelector("[data-art]");
    if (link.closest(".catalog li") && !art?.offsetWidth) art = document.querySelector(".preview img");
    if (!art || art.getBoundingClientRect().top > innerHeight || art.getBoundingClientRect().bottom < 0)
      art = trigger;
    origin.current = { art, trigger, y: scrollY };
    history.pushState({ portfolio: true }, "", link.hash);
    change(matchProject());
  }
  function close() {
    if (history.state?.portfolio) return history.back();
    history.replaceState(null, "", location.pathname + location.search);
    change(undefined);
  }
  return { active, navigate, close };
}

export default function ProjectDialog({ project, onClose }) {
  const dialog = useRef(null);
  useLayoutEffect(() => {
    const el = dialog.current;
    document.body.classList.add("viewing");
    el.showModal();
    el.querySelector(".case-close").focus({ preventScroll: true });
    return () => {
      el.close();
      document.body.classList.remove("viewing");
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="case-heading"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="case-bar">
        <button className="case-close" onClick={onClose}>
          <ArrowLeft size={18} /> Back
        </button>
        <span>{project.fullName ?? project.name}</span>
        <button className="circle" onClick={onClose} aria-label="Close project">
          <X size={18} />
        </button>
      </div>
      <article className="wrap case">
        <div className="case-head">
          <div>
            <span className="label">{project.type}</span>
            <h2 id="case-heading">{project.headline}</h2>
            <p>{project.summary}</p>
            {project.url && (
              <a className="outline" href={project.url} target="_blank" rel="noreferrer">
                Visit {project.name} <ArrowUpRight size={16} />
              </a>
            )}
          </div>
          <img
            className="case-screen"
            style={{ aspectRatio: ratio(project.id) }}
            src={imagePath(project.id)}
            alt={project.alt}
          />
        </div>
        <div className="case-info">
          <div>
            <h3>How it works</h3>
            <p>{project.detail}</p>
          </div>
          <div>
            <h3>Built with</h3>
            <p>{project.tools}</p>
          </div>
        </div>
        {project.gallery?.map(([id, alt]) => (
          <img key={id} style={{ aspectRatio: ratio(id) }} src={imagePath(id)} alt={alt} loading="lazy" />
        ))}
      </article>
    </dialog>
  );
}
