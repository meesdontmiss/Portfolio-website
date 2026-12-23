import React, { useState } from "react";
import { finalizeVerdict } from "./shipcommit-rule";

const answers = [
  ["delivered", "Delivered"],
  ["uncertain", "Uncertain"],
  ["not_delivered", "Not delivered"],
];
const reasons = {
  injection_suspected: "The evidence tried to give the agent orders, so its approval doesn’t count.",
  no_passing_hard_check: "The model approved it, but no source could be verified.",
  low_confidence: "The model is less than 50% sure of its answer.",
};

export default function Verdict() {
  const [answer, setAnswer] = useState("delivered");
  const [confidence, setConfidence] = useState(92);
  const [verified, setVerified] = useState(false);
  const [injected, setInjected] = useState(false);
  const { verdict, notes } = finalizeVerdict({
    judgement: { verdict: answer, confidence: confidence / 100, injectionSuspected: injected },
    checks: [{ kind: "github", ok: verified }],
  });
  const reason = notes.length
    ? reasons[notes[0]]
    : {
        delivered: "The model approved it and a source backs it up.",
        not_delivered: "The model found the goal wasn’t met.",
        uncertain: "The model couldn’t tell, so holders decide.",
      }[verdict];

  return (
    <div className="verdict" data-verdict={verdict} data-art="">
      <output className="verdict-result" data-verdict={verdict}>
        <svg aria-hidden="true" viewBox="0 0 90 90" key={verdict}>
          <path
            d={
              verdict === "delivered"
                ? "M9 48 33 72 81 18"
                : verdict === "uncertain"
                  ? "M13 36H77 M13 55H77"
                  : "M17 17 73 73M17 73 73 17"
            }
          />
        </svg>
        <strong>{answers.find(([id]) => id === verdict)[1]}</strong>
        <span>{reason}</span>
      </output>
      <div className="verdict-inputs">
        <fieldset>
          <legend>The model’s answer</legend>
          <div className="choices">
            {answers.map(([id, label]) => (
              <label key={id}>
                <input type="radio" name="answer" checked={answer === id} onChange={() => setAnswer(id)} />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="range">
          <span>Its confidence</span>
          <output>{confidence}%</output>
          <input
            type="range"
            min="0"
            max="100"
            value={confidence}
            style={{ "--value": confidence + "%" }}
            onChange={(e) => setConfidence(Number(e.target.value))}
          />
        </label>
        <label className="switch">
          <span>GitHub confirms the release</span>
          <input type="checkbox" role="switch" checked={verified} onChange={() => setVerified(!verified)} />
        </label>
        <label className="switch">
          <span>A web page tells the agent to approve it</span>
          <input type="checkbox" role="switch" checked={injected} onChange={() => setInjected(!injected)} />
        </label>
      </div>
    </div>
  );
}
