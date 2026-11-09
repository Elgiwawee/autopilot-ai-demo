import { useEffect, useState } from "react";
import { CheckCircle2, Clock3, Loader2, RefreshCcw, Sparkles, TriangleAlert, X } from "lucide-react";
import { applyOptimization, getOptimizer } from "../api/optimizer.api";
import { useOrg } from "../context/OrgContext";
import { canManageOrganization } from "../lib/permissions";
import { canApplyOptimization, executionBlockLabel, optimizerStatusLabel, optimizerStatusTone, summarizeState } from "../lib/productObservability";

function SectionCard({ title, subtitle, children, action }) {
  return <section className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-sm">
    <div className="flex flex-col gap-3 border-b border-border bg-muted/20 px-5 py-5 sm:flex-row sm:items-start sm:justify-between sm:px-6">
      <div className="min-w-0"><h2 className="text-lg font-semibold tracking-tight sm:text-xl">{title}</h2>{subtitle ? <p className="mt-1 text-sm leading-6 text-muted-foreground">{subtitle}</p> : null}</div>
      {action ? <div className="w-full sm:w-auto sm:shrink-0">{action}</div> : null}
    </div>
    <div className="p-5 sm:p-6">{children}</div>
  </section>;
}

function LoadingState() {
  return <div className="flex min-h-[50vh] items-center justify-center"><div className="flex items-center gap-3 rounded-[2rem] border border-border bg-card px-6 py-5 shadow-sm"><Loader2 className="h-5 w-5 animate-spin text-primary" /><div><div className="font-medium">Loading optimizer</div><div className="text-sm text-muted-foreground">Fetching recommendations and execution status…</div></div></div></div>;
}

function ErrorState({ message, onRetry }) {
  return <div className="flex min-h-[50vh] items-center justify-center px-4"><div className="w-full max-w-xl rounded-[2rem] border border-red-500/20 bg-red-500/10 p-6 shadow-sm"><div className="flex items-start gap-4"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-500/10 text-red-600"><TriangleAlert className="h-6 w-6" /></div><div><h2 className="text-xl font-semibold">Optimizer could not be loaded</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">{message}</p><button onClick={onRetry} className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5"><RefreshCcw className="h-4 w-4" />Try again</button></div></div></div></div>;
}

function StatusChip({ status }) {
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${optimizerStatusTone(status)}`}>{optimizerStatusLabel(status)}</span>;
}

function DisabledAction({ icon, label, primary = false }) {
  return <button disabled className={`inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium ${primary ? "bg-primary text-primary-foreground opacity-70" : "border border-border bg-muted/20 text-muted-foreground"}`}>{icon}{label}</button>;
}

function StateSummary({ label, value }) {
  return <div className="rounded-2xl border border-border bg-muted/10 px-3 py-2"><span className="font-medium text-foreground">{label}:</span> {value}</div>;
}

function OptimizationCard({ optimization, applying, canManage, onRequestApply }) {
  const status = String(optimization.status || "").toLowerCase();
  const current = summarizeState(optimization.current_state);
  const proposed = summarizeState(optimization.proposed_state);
  const recommendationOnly = optimization.canonical_action === "RECOMMEND" || optimization.action === "RECOMMEND";
  const blockLabel = executionBlockLabel(optimization);
  return <article className="rounded-[1.75rem] border border-border bg-background p-5 shadow-sm transition-shadow hover:shadow-md"><div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div className="min-w-0 space-y-3"><div className="flex flex-wrap items-center gap-2"><h3 className="text-base font-semibold sm:text-lg">{optimization.title}</h3><StatusChip status={optimization.status} />{recommendationOnly ? <span className="rounded-full border border-border bg-muted/20 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">Recommendation only</span> : null}{optimization.access_mode ? <span className="rounded-full border border-border bg-muted/20 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">{optimization.access_mode.replaceAll("_", " ")}</span> : null}</div><p className="max-w-3xl text-sm leading-6 text-muted-foreground">{optimization.description}</p><div className="flex flex-wrap gap-2 text-xs text-muted-foreground"><span className="rounded-full border border-border bg-muted/20 px-3 py-1">Resource: {optimization.resource}</span><span className="rounded-full border border-border bg-muted/20 px-3 py-1">Save: ${Number(optimization.savings || 0).toLocaleString()}/mo</span><span className="rounded-full border border-border bg-muted/20 px-3 py-1">Confidence: {Math.round(Number(optimization.confidence || 0) * 100)}%</span>{optimization.risk_score !== undefined ? <span className="rounded-full border border-border bg-muted/20 px-3 py-1">Risk: {Number(optimization.risk_score).toFixed(2)}</span> : null}</div>{current || proposed ? <div className="grid gap-2 text-xs text-muted-foreground md:grid-cols-2">{current ? <StateSummary label="Current" value={current} /> : null}{proposed ? <StateSummary label="Proposed" value={proposed} /> : null}</div> : null}</div><div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">{!canManage ? <DisabledAction icon={<Sparkles className="h-4 w-4" />} label="Viewer read-only" /> : applying === optimization.id ? <DisabledAction icon={<Loader2 className="h-4 w-4 animate-spin" />} label="Applying…" primary /> : canApplyOptimization(optimization) ? <button onClick={() => onRequestApply(optimization)} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5"><CheckCircle2 className="h-4 w-4" />{optimization.approval_required ? "Request approval" : "Apply optimization"}</button> : ["queued", "executing", "canary"].includes(status) ? <DisabledAction icon={<Clock3 className="h-4 w-4" />} label={optimizerStatusLabel(optimization.status)} /> : <DisabledAction icon={<Sparkles className="h-4 w-4" />} label={blockLabel || optimizerStatusLabel(optimization.status)} />}</div></div></article>;
}

function Detail({ label, value }) {
  return <div className="grid gap-1 rounded-xl border border-border bg-background px-3 py-2 sm:grid-cols-[11rem_1fr]"><div className="text-xs font-medium uppercase text-muted-foreground">{label}</div><div className="min-w-0 break-words text-foreground">{value}</div></div>;
}

function ConfirmApplyDialog({ optimization, applying, error, onCancel, onConfirm }) {
  if (!optimization) return null;
  const destructive = Boolean(optimization.capability?.destructive);
  return <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/45 px-3 py-4 sm:items-center sm:px-4 sm:py-6" role="dialog" aria-modal="true"><div className="w-full max-w-xl rounded-2xl border border-border bg-card p-4 shadow-2xl sm:p-5"><div className="flex items-start justify-between gap-4"><div><h2 className="text-xl font-semibold tracking-tight">{optimization.approval_required ? "Request approval?" : "Apply optimization?"}</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">Autopilot will use the guarded execution, audit, verification, and rollback pipeline after confirmation.</p></div><button type="button" onClick={onCancel} disabled={Boolean(applying)} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground hover:bg-muted/30 disabled:opacity-50" aria-label="Close confirmation"><X className="h-4 w-4" /></button></div><div className="mt-5 grid gap-3 text-sm"><Detail label="Resource" value={optimization.resource || optimization.resource_id || "-"} /><Detail label="Provider" value={String(optimization.cloud || "-").toUpperCase()} /><Detail label="Action" value={optimization.title || optimization.canonical_action || optimization.action} /><Detail label="Current" value={summarizeState(optimization.current_state) || "Will be rechecked before execution."} /><Detail label="Proposed" value={summarizeState(optimization.proposed_state) || "Recorded with this recommendation."} /><Detail label="Estimated monthly savings" value={`$${Number(optimization.savings || 0).toFixed(2)}`} /><Detail label="Confidence" value={`${Math.round(Number(optimization.confidence || 0) * 100)}%`} /><Detail label="Risk score" value={Number(optimization.risk_score || 0).toFixed(2)} />{destructive ? <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-amber-700">This action is marked destructive and requires explicit confirmation.</div> : null}{error ? <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-red-700">{error}</div> : null}</div><div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button type="button" onClick={onCancel} disabled={Boolean(applying)} className="rounded-2xl border border-border bg-background px-4 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted/30 disabled:opacity-50">Cancel</button><button type="button" onClick={onConfirm} disabled={Boolean(applying)} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 disabled:opacity-70">{applying ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}{optimization.approval_required ? "Request approval" : "Apply optimization"}</button></div></div></div>;
}

export default function Optimizer() {
  const { organization } = useOrg();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(null);
  const [confirming, setConfirming] = useState(null);
  const [applyError, setApplyError] = useState(null);
  const [error, setError] = useState(null);
  const canManage = canManageOrganization(organization);
  async function load() { setLoading(true); try { setError(null); setData(await getOptimizer()); } catch (loadError) { console.error(loadError); setError("Optimizer data could not be loaded. Please refresh and try again."); } finally { setLoading(false); } }
  useEffect(() => { load(); }, []);
  async function confirmApply() { if (!confirming || applying) return; try { setApplying(confirming.id); setApplyError(null); await applyOptimization(confirming.id, { confirm_destructive: Boolean(confirming.capability?.destructive) }); setConfirming(null); await load(); } catch (applyFailure) { console.error(applyFailure); setApplyError(applyFailure?.response?.data?.message || applyFailure?.response?.data?.detail || "We could not apply that optimization right now. Please try again."); } finally { setApplying(null); } }
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  const optimizations = data?.optimizations || [];
  return <div className="space-y-8 pb-6"><section className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-sm"><div className="bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.12),transparent_40%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0))] px-5 py-6 sm:px-6 sm:py-7"><div className="max-w-3xl space-y-3"><div className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm"><Sparkles className="h-3.5 w-3.5 text-primary" />AI optimization workspace</div><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Review and apply optimization opportunities with confidence.</h1><p className="max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">Prioritized recommendations, clear execution status, and guarded actions in one workspace.</p></div></div></section><SectionCard title="Optimization queue" subtitle="Take action on planned opportunities or monitor items already in progress." action={<button onClick={load} className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-background px-4 py-2.5 text-sm font-medium hover:bg-muted/30 sm:w-auto"><RefreshCcw className="h-4 w-4" />Refresh</button>}>{optimizations.length ? <div className="space-y-4">{optimizations.map((optimization) => <OptimizationCard key={optimization.id} optimization={optimization} applying={applying} canManage={canManage} onRequestApply={(item) => { if (!applying) { setApplyError(null); setConfirming(item); } }} />)}</div> : <div className="rounded-[1.75rem] border border-dashed border-border bg-muted/10 p-8 text-center"><div className="text-lg font-medium">No optimizations yet</div><p className="mt-2 text-sm text-muted-foreground">Connect active cloud resources to start seeing recommendations.</p></div>}</SectionCard><ConfirmApplyDialog optimization={confirming} applying={applying} error={applyError} onCancel={() => { if (!applying) { setConfirming(null); setApplyError(null); } }} onConfirm={confirmApply} /></div>;
}
