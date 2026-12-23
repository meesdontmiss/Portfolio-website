import React, { useState } from "react";

// Ship & Commit's release rules, from docs/platform-overview.md sections 5 and 6.
export function settle(agent, holders) {
  if (holders === "approve") return { passed: true, title: "Approved by holders", split: [100, 0, 0, 0] };
  if (holders === "reject") return { passed: false, title: "Vetoed by holders", split: [0, 50, 45, 5] };
  if (agent === "delivered") return { passed: true, title: "Approved by the agent", split: [100, 0, 0, 0] };
  // With no voters to pay, their half goes to buybacks too.
  return { passed: false, title: "Milestone missed", split: [0, 0, 95, 5] };
}

const people = ["Creator", "Holders who voted", "$SHIP buybacks", "Vote rewards"];
const amount = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 2 }) + " SOL";

function Choice({ legend, name, value, onChange, options }) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="voyage-choice">
        {options.map(([id, label]) => (
          <label key={id}>
            <input type="radio" name={name} checked={value === id} onChange={() => onChange(id)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function Voyage() {
  const [fees, setFees] = useState(12);
  const [agent, setAgent] = useState("delivered");
  const [holders, setHolders] = useState("none");
  const { passed, title, split } = settle(agent, holders);
  return (
    <div className="voyage arrive" data-passed={passed}>
      <section>
        <h3>Lock</h3>
        <p>Trading fees go into the project’s escrow instead of the creator’s wallet.</p>
        <div className="voyage-lock">
          <img src="/shipcommit/lock.webp" width="498" height="600" alt="" loading="lazy" />
          <label>
            <span>Example fees locked</span>
            <output>{fees} SOL</output>
            <input
              type="range"
              min="1"
              max="40"
              value={fees}
              style={{ "--value": (100 * (fees - 1)) / 39 + "%" }}
              onChange={(e) => setFees(Number(e.target.value))}
            />
          </label>
        </div>
      </section>
      <section>
        <h3>Verify</h3>
        <p>The creator says a milestone shipped. The agent checks the evidence, and holders can overrule it.</p>
        <Choice
          legend="The agent says"
          name="agent"
          value={agent}
          onChange={setAgent}
          options={[
            ["delivered", "Delivered"],
            ["uncertain", "Uncertain"],
          ]}
        />
        <Choice
          legend="Holders"
          name="holders"
          value={holders}
          onChange={setHolders}
          options={[
            ["approve", "Approve"],
            ["reject", "Reject"],
            ["none", "Don’t vote"],
          ]}
        />
      </section>
      <section>
        <h3>Release</h3>
        <p role="status" className="voyage-result" key={title}>
          <b>{title}</b> {passed ? "The creator can claim the fees." : "The locked fees are forfeited."}
        </p>
        <ul>
          {people.map((who, i) => (
            <li key={who} data-paid={split[i] > 0}>
              <span>{who}</span>
              <span>{amount((fees * split[i]) / 100)}</span>
              <i style={{ transform: "scaleX(" + split[i] / 100 + ")" }} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
