// src/pages/autopilot.jsx

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  Loader2,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  RefreshCcw,
  PlayCircle,
} from "lucide-react";
import {
  getAutopilotStatus,
  updateAutopilotMode,
  runAutopilotNow,
} from "../api/autopilot.api";

const MODES = ["OFF", "RECOMMEND", "AUTO_SAFE", "AUTO_AGGRESSIVE"];

function SectionCard({ title, subtitle, children, action }) {
  return (
    <div className="rounded-[2rem] border border-border bg-card shadow-sm overflow-hidden">
      <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-5 border-b border-border bg-muted/20">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold tracking-tight">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-muted-foreground leading-6">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="rounded-[2rem] border border-border bg-card px-6 py-5 shadow-sm flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <div>
          <div className="font-medium">Loading Autopilot control</div>
          <div className="text-sm text-muted-foreground">Retrieving the latest mode and account status…</div>
        </div>
      </div>
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="min-h-[50vh] flex items-center justify-center px-4">
      <div className="w-full max-w-xl rounded-[2rem] border border-red-500/20 bg-red-500/10 p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-600 shrink-0">
            <TriangleAlert className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-semibold">Autopilot control is unavailable</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{message}</p>
            <button
              onClick={onRetry}
              className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5"
            >
              <RefreshCcw className="h-4 w-4" />
              Try again
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ModePill({ active, disabled, children }) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={`inline-flex items-center justify-center rounded-full px-3.5 py-2 text-xs font-medium transition ${
        active
          ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
          : "bg-muted/20 text-muted-foreground hover:bg-muted/40"
      } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      {children}
    </button>
  );
}

function ModeDescription({ mode }) {
  const map = {
    OFF: "No autonomous actions will run.",
    RECOMMEND: "Autopilot will analyze and recommend, but not execute.",
    AUTO_SAFE: "Automation is limited to safer actions within policy.",
    AUTO_AGGRESSIVE: "Broader automation enabled with stricter risk awareness.",
  };
  return map[mode] || mode;
}

export default function Autopilot() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState(null);

  const loadStatus = async ({ soft = false } = {}) => {
    try {
      soft ? null : setLoading(true);
      setError(null);
      const res = await getAutopilotStatus();
      setStatus(res);
    } catch (err) {
      console.error(err);
      setError("Autopilot status could not be loaded. Please refresh and try again.");
    } finally {
      soft ? null : setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const autoDisabled = status?.effective_status === "DISABLED";

  const globalState = useMemo(() => {
    if (!status) return null;
    return status.autopilot_enabled ? "Enabled" : "Disabled";
  }, [status]);

  const changeMode = async (accountId, mode) => {
    if (autoDisabled || savingId) return;
    try {
      setSavingId(accountId);
      await updateAutopilotMode(accountId, mode);
      await loadStatus({ soft: true });
    } catch (err) {
      console.error(err);
      setError("We could not update the Autopilot mode. Please try again.");
    } finally {
      setSavingId(null);
    }
  };

  const handleRunNow = async () => {
    if (autoDisabled || running) return;
    try {
      setRunning(true);
      await runAutopilotNow();
      await loadStatus({ soft: true });
    } catch (err) {
      console.error(err);
      setError("Autopilot could not be run right now. Please try again.");
    } finally {
      setRunning(false);
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={() => loadStatus()} />;
  if (!status) return null;

  return (
    <div className="space-y-8 pb-6">
      <div className="rounded-[2rem] border border-border bg-card shadow-sm overflow-hidden">
        <div className="px-5 sm:px-6 py-6 sm:py-7 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.12),transparent_40%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0))]">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
            <div className="space-y-3 max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm w-fit">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                Autopilot control center
              </div>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
                Configure automation with clarity and confidence.
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground leading-7 max-w-2xl">
                Manage cloud account modes, keep the policy boundary visible, and run the engine manually when your team needs immediate action.
              </p>
            </div>

            <div className="flex flex-col items-start lg:items-end gap-3 shrink-0">
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-semibold ${
                  status.autopilot_enabled
                    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600"
                    : "border-red-500/20 bg-red-500/10 text-red-600"
                }`}
              >
                {globalState === "Enabled" ? "Autopilot Enabled" : "Autopilot Disabled"}
              </span>
              <button
                onClick={() => loadStatus({ soft: true })}
                className="inline-flex items-center gap-2 rounded-2xl border border-border bg-background px-4 py-2.5 text-sm font-medium text-muted-foreground transition hover:bg-muted/30"
              >
                <RefreshCcw className="h-4 w-4" />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      {!status.autopilot_enabled && (
        <div className="rounded-[1.75rem] border border-red-500/20 bg-red-500/10 p-5 text-sm leading-7 text-red-700 shadow-sm">
          Autopilot is currently disabled at the global level. Enable it from Safety Settings before automation can run.
        </div>
      )}

      <div className="grid gap-5">
        {status.accounts?.map((account) => (
          <SectionCard
            key={account.cloud_account_id}
            title="Cloud account"
            subtitle={account.cloud_account_id}
            action={
              <div className="inline-flex items-center rounded-full border border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground">
                Mode: <span className="ml-1 font-semibold text-foreground">{account.mode}</span>
              </div>
            }
          >
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground leading-6">
                {ModeDescription(account.mode)}
              </p>
              <div className="flex flex-wrap gap-2">
                {MODES.map((m) => (
                  <button
                    key={m}
                    disabled={autoDisabled || savingId === account.cloud_account_id}
                    onClick={() => changeMode(account.cloud_account_id, m)}
                    className={`inline-flex items-center justify-center rounded-full px-3.5 py-2 text-xs font-medium transition ${
                      account.mode === m
                        ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                        : "bg-muted/20 text-muted-foreground hover:bg-muted/40"
                    } ${autoDisabled || savingId === account.cloud_account_id ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    {savingId === account.cloud_account_id && account.mode !== m ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin mr-2" />
                    ) : null}
                    {m.replaceAll("_", " ")}
                  </button>
                ))}
              </div>
            </div>
          </SectionCard>
        ))}
      </div>

      <SectionCard
        title="Manual execution"
        subtitle="Trigger Autopilot immediately when you want a fresh optimization pass."
        action={
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground">
            <Activity className="h-3.5 w-3.5 text-primary" />
            Manual run
          </div>
        }
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <div className="font-medium">Run Autopilot now</div>
            <p className="text-sm leading-6 text-muted-foreground">
              Useful after a major change, new account connection, or policy update.
            </p>
          </div>
          <button
            disabled={autoDisabled || running}
            onClick={handleRunNow}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
          >
            {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlayCircle className="h-4 w-4" />}
            {running ? "Running…" : "Run now"}
          </button>
        </div>
      </SectionCard>
    </div>
  );
}