// @ts-check
// Whether an entry is ready to publish (Portfolio V1; requirement R10).
// The same rules as the build: the problems come from checkAll, and a
// problem that is an error in a published entry stops the build.

/**
 * @param {{ severity: string }[]} problems the entry's own problems
 * @param {boolean} draft
 * @returns {{ kind: "errors" | "unfinished" | "ready" | "published", label: string, detail: string }}
 */
export function readiness(problems, draft) {
  const errors = problems.filter((p) => p.severity === "error").length;
  const warnings = problems.length - errors;
  if (errors) {
    return { kind: "errors", label: `Not ready: ${errors} ${errors === 1 ? "error" : "errors"}`, detail: "The build would stop on these. Fix each one; the message says how." };
  }
  if (draft && warnings) {
    return { kind: "unfinished", label: `Unfinished: ${warnings} to do`, detail: "Fine for a draft. Each of these becomes an error once Draft is unticked." };
  }
  if (draft) {
    return { kind: "ready", label: "Ready to publish", detail: "Every check passes. Untick Draft and save, then follow Changes to publish." };
  }
  if (warnings) {
    return { kind: "unfinished", label: `Published, ${warnings} to review`, detail: "The build allows these, but each needs an editorial look." };
  }
  return { kind: "published", label: "Published and passing", detail: "This entry is on the site once it's merged into main." };
}
