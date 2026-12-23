import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Copy, Check } from "lucide-react";

// Keep the actual heading available to readers throughout the reveal.
export function Title({ children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.classList.add("revealed");
      observer.disconnect();
    }, { threshold: 0.35 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return (
    <h2 className="matrix-title" ref={ref} aria-label={children}>
      {children.split(" ").map((word, i) => (
        <React.Fragment key={i}>
          {i > 0 && " "}
          <span aria-hidden="true">{[...word].map((char, j) => (
            <b key={j} style={{"--order": i * 7 + j}}>{char}</b>
          ))}</span>
        </React.Fragment>
      ))}
    </h2>
  );
}

const examples = [
  ["boss", "Hearing and answering", "At startup the server speaks a test phrase, transcribes it and checks for the expected words."],
  ["nightshift", "Running untrusted code", "Code written by the model runs in a WebAssembly sandbox with memory and instruction limits. A second process repeats every check that passes."],
  ["shipcommit", "Saying “uncertain”", "The agent must cite its sources. Weak evidence or a low confidence score can’t turn into an approval."],
  ["foundry", "Publishing a game", "Studios submit a store page for review and specify how to divide sales revenue among contributors."],
  ["goodneighbor", "Splitting a donation", "If a neighbor requests six towels and accepts an offer of two, the system reserves those two and leaves room for four more."],
];

// Abstract pixel diagrams of each project's core interaction.
function Diagram({ index }) {
  const paths = [
    ["M-30 -6V6 M-18 -16V16", "M-6 -27V27 M6 -19V19", "M18 -11V11 M30 -5V5"],
    ["M-12 -24 -34 0 -12 24", "M12 -24 34 0 12 24", "M7 -27 -7 27"],
    ["M-30 -24H8 M-30 -8H-4", "M-30 8H-10 M-30 24H-6", "M4 12 14 22 32 -4"],
    ["M-30 15 0 0 30 15 0 30Z", "M-30 0 0 -15 30 0 0 15Z", "M-30 -15 0 -30 30 -15 0 0Z"],
    ["M-28 0V-25H-3V0Z","M3 0V-25H28V0Z", "M-11 17 -2 26 16 8"],
  ];
  return (
    <svg viewBox="-45 -42 90 84" aria-hidden="true" className="diagram">
      {paths[index].map((d, i) => (
        <path key={d} d={d} strokeDasharray="0.1 6.1" style={{"--part":i}} />
      ))}
    </svg>
  );
}

export function Engineering({ projects }) {
  return (
    <section className="engineering container" aria-label="Engineering case studies">
      <div>
        <p className="label">Case studies</p>
        <Title>Inside the work.</Title>
      </div>
      {examples.map(([id, title, text], i) => (
        <a key={id} href={"#project-" + id}>
          <Diagram index={i} />
          <h3>{title}</h3>
          <p>{text}</p>
          <span className="label">{projects.find(p => p.id === id).name} <ArrowUpRight size={15} /></span>
        </a>
      ))}
    </section>
  );
}

export function CopyEmail({ email }) {
  const [status, setStatus] = useState("");
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Copied");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.querySelector(".email span"));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      setStatus("Email selected");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(""), 2200);
  }
  return (
    <button type="button" className="circle copy-email" aria-label="Copy email address" onClick={copy}>
      {status === "Copied" ? <Check /> : <Copy />}
      <span role="status">{status}</span>
    </button>
  );
}
