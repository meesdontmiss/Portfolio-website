// The rule Ship & Commit applies after the model answers, ported from
// app/lib/agent/verdict.ts (finalizeVerdict) with the types removed.
export const MIN_REPORT_CONFIDENCE = 0.5;

const hasPassingHardCheck = (checks) =>
  checks.some((c) => c.ok === true && ["github", "url", "onchain"].includes(c.kind));

export function finalizeVerdict({ judgement, checks }) {
  const notes = [];
  let { verdict, confidence } = judgement;

  if (judgement.injectionSuspected && verdict === "delivered") {
    notes.push("injection_suspected");
    verdict = "uncertain";
  }
  if (verdict === "delivered" && !hasPassingHardCheck(checks)) {
    notes.push("no_passing_hard_check");
    verdict = "uncertain";
  }
  if (verdict !== "uncertain" && confidence < MIN_REPORT_CONFIDENCE) {
    notes.push("low_confidence");
    verdict = "uncertain";
  }
  return { verdict, confidence, notes };
}
