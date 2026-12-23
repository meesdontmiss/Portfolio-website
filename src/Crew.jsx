import React, { useRef, useState } from "react";
import { ArrowLeftRight } from "lucide-react";

const roles = ["Lead", "Developer", "Writer"];
const REWARD = 1000;
const MIN = 5;
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));

// Nightcrew's crew display: drag the dividers and the ring and tags follow.
export default function Crew() {
  const [cuts, setCuts] = useState([50, 80]);
  const [amounts, setAmounts] = useState(false);
  const [focus, setFocus] = useState(-1);
  const stage = useRef(null);
  const bar = useRef(null);
  const shares = [cuts[0], cuts[1] - cuts[0], 100 - cuts[1]];
  const show = (part) => (amounts ? (part * REWARD) / 100 + " USDC" : part + "%");

  function move(i, value) {
    const v = Math.round(value / 5) * 5;
    setCuts((c) => (i ? [c[0], clamp(v, c[0] + MIN, 100 - MIN)] : [clamp(v, MIN, c[1] - MIN), c[1]]));
  }
  function drag(i, e) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const r = bar.current.getBoundingClientRect();
    move(i, (100 * (e.clientX - r.left)) / r.width);
  }
  function keys(i, e) {
    const step = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
    if (!step) return;
    e.preventDefault();
    move(i, cuts[i] + step);
  }
  function light(e) {
    if (e.pointerType === "touch") return;
    const r = stage.current.getBoundingClientRect();
    const home = e.type === "pointerleave";
    stage.current.style.setProperty("--dx", home ? 0 : ((2 * (e.clientX - r.left)) / r.width - 1).toFixed(3));
    stage.current.style.setProperty("--dy", home ? 0 : ((2 * (e.clientY - r.top)) / r.height - 1).toFixed(3));
  }

  return (
    <div className="crew">
      <div className="crew-stage" ref={stage} onPointerMove={light} onPointerLeave={light} data-art="">
        <svg className="crew-ring" viewBox="0 0 500 500" fill="none" aria-hidden="true">
          <circle cx="250" cy="250" r="239" stroke="#ffffff17" />
          <circle cx="250" cy="250" r="201" stroke="#ffffff24" />
          <g className="crew-ticks">
            {Array.from({ length: 120 }, (_, i) => (
              <path
                key={i}
                transform={"rotate(" + i * 3 + " 250 250)"}
                stroke={i % 5 ? "#ffffff47" : "#ffffffe0"}
                strokeWidth=".8"
                d={"M250 20v" + (i % 5 ? 4 : 10)}
              />
            ))}
          </g>
          {shares.map((part, i) => (
            <circle
              key={i}
              className={"crew-arc member" + i}
              data-focus={focus === -1 ? undefined : focus === i}
              cx="250"
              cy="250"
              r="216"
              pathLength="100"
              strokeDasharray={part - 1 + " " + (101 - part)}
              strokeDashoffset={-[0, cuts[0], cuts[1]][i]}
              transform="rotate(-144 250 250)"
            />
          ))}
        </svg>
        <div className="crew-stag">
          <img
            src="/night-stag.webp"
            width="1536"
            height="1024"
            loading="lazy"
            alt="Nightcrew’s mechanical stag beetle in orange and chrome"
          />
          <i />
        </div>
        {roles.map((role, i) => (
          <button
            key={role}
            className={"crew-tag member" + i}
            aria-label={role + " gets " + show(shares[i]) + ". Switch between percent and USDC."}
            onClick={() => setAmounts(!amounts)}
            onPointerEnter={() => setFocus(i)}
            onPointerLeave={() => setFocus(-1)}
            onFocus={() => setFocus(i)}
            onBlur={() => setFocus(-1)}
          >
            <svg viewBox="0 0 24 25" fill="currentColor" aria-hidden="true">
              <path d="M2.8 2.3 21 13c1 .55.9 2-.3 2.2l-7.1 1.1-3.4 6.2c-.6 1.1-1.9.9-2.2-.2L1.1 3.7c-.35-1.05.63-1.93 1.7-1.4Z" />
            </svg>
            <span>
              {role} <b>{show(shares[i])}</b>
            </span>
          </button>
        ))}
      </div>
      <div className="crew-split">
        <div className="crew-split-head">
          <span>Drag to split an example reward</span>
          <button aria-pressed={amounts} onClick={() => setAmounts(!amounts)}>
            1,000 USDC <ArrowLeftRight size={14} />
          </button>
        </div>
        <div className="crew-bar" ref={bar}>
          {shares.map((part, i) => (
            <i key={i} className={"member" + i} style={{ width: part + "%" }} />
          ))}
          {cuts.map((cut, i) => (
            <span
              key={i}
              role="slider"
              tabIndex="0"
              aria-label={"Divide the reward between " + roles[i] + " and " + roles[i + 1]}
              aria-valuemin={i ? cuts[0] + MIN : MIN}
              aria-valuemax={i ? 100 - MIN : cuts[1] - MIN}
              aria-valuenow={cut}
              aria-valuetext={roles[i] + " " + shares[i] + "%, " + roles[i + 1] + " " + shares[i + 1] + "%"}
              style={{ left: cut + "%" }}
              onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
              onPointerMove={(e) => drag(i, e)}
              onKeyDown={(e) => keys(i, e)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
