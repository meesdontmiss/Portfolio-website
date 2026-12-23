import React, { useEffect, useRef } from "react";
import { ArrowUpRight, X } from "lucide-react";

export const imagePath = (id) => "/work/" + id + ".webp";

export default function ProjectDialog({ project, onClose }) {
  const dialog = useRef(null);
  const screens = [[project.id, project.alt], ...(project.gallery || [])];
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
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return onClose();
    element.classList.add("closing");
    element
      .animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "both" })
      .finished.then(() => element.open && onClose(), () => {});
  }
  return (
    <dialog ref={dialog} aria-labelledby="case-heading" onCancel={requestClose}>
      <div className="case-bar">
        <span>{project.fullName ?? project.name}</span>
        <button type="button" className="case-close" onClick={requestClose}>
          Close <X size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
      <article className="case">
        <h2 id="case-heading">{project.headline}</h2>
        <div className="case-body">
          <div>
            <p className="case-lead">{project.summary}</p>
            <p>{project.detail}</p>
          </div>
          <dl>
            <div>
              <dt>Type</dt>
              <dd>{project.type}</dd>
            </div>
            <div>
              <dt>Built with</dt>
              <dd>{project.tools}</dd>
            </div>
            {project.url && (
              <div>
                <dt>Live site</dt>
                <dd>
                  <a href={project.url} target="_blank" rel="noreferrer">
                    {new URL(project.url).hostname.replace(/^(\w+)-production.*/, "$1")}
                    <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </div>
        {screens.map(([id, alt]) => (
          <img key={id} src={imagePath(id)} alt={alt} />
        ))}
      </article>
    </dialog>
  );
}
