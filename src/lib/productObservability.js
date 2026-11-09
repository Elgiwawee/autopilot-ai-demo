export const OPTIMIZER_STATUS_LABELS = {
  planned: "Planned",
  queued: "Queued",
  executing: "Executing",
  canary: "Canary",
  committed: "Applied",
  rolled_back: "Rolled back",
  failed: "Failed",
  skipped_policy: "Skipped by policy",
};

const EXECUTION_BLOCK_LABELS = {
  RECOMMENDATION_ONLY: "Recommendation only",
  EXECUTION_ACCESS_REQUIRED: "Execution access required",
  ACCESS_MODE_TOO_LOW: "Higher execution access required",
  POLICY_BLOCKED: "Blocked by policy",
  APPROVAL_PENDING: "Approval pending",
  EXECUTION_IN_PROGRESS: "Execution in progress",
  ALREADY_EXECUTED: "Already applied",
  STALE_RECOMMENDATION: "Refresh recommendation",
};

export function optimizerStatusLabel(status) {
  const raw = String(status || "");
  return OPTIMIZER_STATUS_LABELS[raw.toLowerCase()] || raw || "Unknown";
}

export function optimizerStatusTone(status) {
  const key = String(status || "").toLowerCase();
  if (key === "committed") return "border-emerald-500/20 bg-emerald-500/10 text-emerald-600";
  if (key === "failed") return "border-red-500/20 bg-red-500/10 text-red-600";
  if (["queued", "executing", "canary"].includes(key)) return "border-amber-500/20 bg-amber-500/10 text-amber-600";
  if (key === "planned") return "border-blue-500/20 bg-blue-500/10 text-blue-600";
  if (key === "skipped_policy") return "border-slate-300 bg-slate-100 text-slate-700";
  return "border-border bg-muted/20 text-muted-foreground";
}

export function canApplyOptimization(optimization) {
  const status = String(optimization?.status || "").toLowerCase();
  return Boolean(optimization?.execution_available && ["planned", "failed"].includes(status));
}

export function executionBlockLabel(optimization) {
  const reason = String(optimization?.execution_block_reason || "");
  if (reason) return EXECUTION_BLOCK_LABELS[reason] || reason.replaceAll("_", " ").toLowerCase();
  const mode = String(optimization?.access_mode || "").toUpperCase();
  return ["RECOMMEND", "OFF"].includes(mode) ? EXECUTION_BLOCK_LABELS.EXECUTION_ACCESS_REQUIRED : "";
}

export function summarizeState(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return "";
  return Object.entries(value)
    .slice(0, 4)
    .map(([key, item]) => `${key.replaceAll("_", " ")}: ${typeof item === "object" ? JSON.stringify(item) : item}`)
    .join(" · ");
}
