import React, { useEffect, useRef, useState } from "react";
import { Check, RotateCcw, X, Pause, Play, Terminal } from "lucide-react";
import run from "./nightshift-run.json";

const { task } = run;
// Show both attempts with two-space indents so they compare cleanly.
const attempts = run.attempts.map((attempt) =>
  /\n {4}\S/.test(attempt.code) && !/\n {2}\S/.test(attempt.code)
    ? { ...attempt, code: attempt.code.replace(/^( {4})+/gm, (s) => " ".repeat(s.length / 2)) }
    : attempt,
);
const name = task.signature.split("(")[0];
const show = (value) => "“" + value + "”";
const TOKEN = /("[^"]*"|'[^']*'|\b(?:function|let|const|for|if|else|return|break)\b|\b\d+\b)/;

function Code({ children }) {
  return children.split(TOKEN).map((part, i) =>
    i % 2 ? (
      <span key={i} className={/^["']/.test(part) ? "string" : /^\d/.test(part) ? "number" : "word"}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

// Replays a saved run. Nothing is generated here.
export default function Nightshift({ blocked }) {
  const [round, setRound] = useState(0);
  const [typed, setTyped] = useState(0);
  const [checked, setChecked] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const root = useRef(null);
  const { code, rows } = attempts[round];

  function finish(index) {
    setPlaying(false);
    setRound(index);
    setTyped(attempts[index].code.length);
    setChecked(attempts[index].rows.length);
  }
  function play() {
    setRound(0);
    setTyped(0);
    setChecked(0);
    setPlaying(true);
    setPaused(false);
  }

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const sync = () => setVisible(inView && !document.hidden);
    const reduce = () => {
      if (motion.matches) finish(attempts.length - 1);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.15;
        sync();
      },
      { threshold: 0.15 },
    );
    observer.observe(root.current);
    if (motion.matches) reduce();
    else play();
    motion.addEventListener("change", reduce);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", reduce);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    if (!playing || !visible || paused || blocked) return;
    let step, wait;
    if (typed < code.length) {
      step = () => setTyped(Math.min(code.length, typed + 5));
      wait = 26;
    } else if (checked < rows.length) {
      step = () => setChecked(checked + 1);
      wait = 420;
    } else if (round < attempts.length - 1) {
      step = () => {
        setRound(round + 1);
        setTyped(0);
        setChecked(0);
      };
      wait = 2000;
    } else {
      step = () => setPlaying(false);
      wait = 0;
    }
    const timer = setTimeout(step, wait);
    return () => clearTimeout(timer);
  }, [blocked, visible, paused, playing, typed, checked, round]);

  return (
    <div className="run" ref={root} data-art="">
      <p className="run-task">
        <span className="mono">
          <Terminal size={17} /> Recorded run · {run.date}
        </span>{" "}
        {task.goal}
      </p>
      <div className="run-bar">
        <div role="group" aria-label="Attempt">
          {attempts.map((_, i) => (
            <button key={i} type="button" aria-pressed={round === i} onClick={() => finish(i)}>
              Attempt {i + 1}
            </button>
          ))}
        </div>
        <div>
          {playing && (
            <button
              type="button"
              aria-label={paused ? "Resume run" : "Pause run"}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
          <button type="button" className="run-replay" onClick={play}>
            <RotateCcw size={16} strokeWidth={1.75} aria-hidden="true" /> Replay
          </button>
        </div>
      </div>
      <pre className="run-code" tabIndex={0} aria-label={"Code from attempt " + (round + 1)}>
        <code>
          <Code>{code.slice(0, typed)}</Code>
        </code>
      </pre>
      <ul className="run-checks">
        {task.cases.map(({ args, expected }, i) => {
          const row = i < checked ? rows[i] : null;
          return (
            <li key={i} data-state={row ? (row.pass ? "pass" : "fail") : "waiting"}>
              <span className="run-mark">
                {row &&
                  (row.pass ? <Check size={18} aria-label="Passed" /> : <X size={18} aria-label="Failed" />)}
              </span>
              <code>
                {name}({show(args[0])}, {args[1]})
              </code>
              <span className="run-result">
                {row ? show(row.actual) : ""}
                {row && !row.pass && <small>expected {show(expected)}</small>}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
