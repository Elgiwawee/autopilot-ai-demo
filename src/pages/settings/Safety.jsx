// src/pages/settings/Safety.jsx
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  getGlobalSafety,
  toggleAutopilot,
} from "../../api/safety.api";
import SafetyBanner from "../../components/safety/SafetyBanner";
import toast from "react-hot-toast";
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  Loader2,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  RefreshCcw,
} from "lucide-react";

// --------------------------------------------
// Reusable Premium Components (mirroring Optimizer)
// --------------------------------------------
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

function LoadingState({ message = "Loading safety settings…" }) {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="rounded-[2rem] border border-border bg-card px-6 py-5 shadow-sm flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <div>
          <div className="font-medium">Loading safety</div>
          <div className="text-sm text-muted-foreground">{message}</div>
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
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Safety settings could not be loaded</h2>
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

function StatusChip({ status, label, icon: Icon }) {
  const tone =
    status === "enabled"
      ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600"
      : status === "locked"
      ? "border-red-500/20 bg-red-500/10 text-red-600"
      : "border-border bg-muted/20 text-muted-foreground";

  const displayLabel = label || status || "Unknown";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium ${tone}`}>
      {Icon && <Icon className="h-3 w-3" />}
      {displayLabel}
    </span>
  );
}

// --------------------------------------------
// Main Component
// --------------------------------------------
export default function Safety() {
  const [safety, setSafety] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toggling, setToggling] = useState(false);

  // Load safety data
  async function loadSafety() {
    try {
      setError(null);
      const data = await getGlobalSafety();
      setSafety(data);
    } catch (err) {
      console.error("Failed to load safety:", err);
      setError("Safety settings could not be loaded. Please refresh and try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSafety();
  }, []);

  // Real-time polling every 5s (only if not loading/error)
  useEffect(() => {
    const interval = setInterval(() => {
      if (!loading && !error) {
        loadSafety();
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [loading, error]);

  // Toggle handler
  async function handleToggle() {
    setToggling(true);
    try {
      const updated = await toggleAutopilot();
      toast.success(`Autopilot ${updated.autopilot_enabled ? "enabled" : "locked"}`);
      setSafety((prev) => ({
        ...prev,
        autopilot_enabled: updated.autopilot_enabled,
      }));
    } catch (err) {
      console.error("Toggle failed", err);
      toast.error("Failed to toggle autopilot");
    } finally {
      setToggling(false);
    }
  }

  if (loading) return <LoadingState message="Fetching safety settings…" />;
  if (error) return <ErrorState message={error} onRetry={loadSafety} />;
  if (!safety) return null;

  const isEnabled = safety.autopilot_enabled;

  return (
    <div className="space-y-8 pb-6">
      {/* HERO */}
      <div className="rounded-[2rem] border border-border bg-card shadow-sm overflow-hidden">
        <div className="px-5 sm:px-6 py-6 sm:py-7 bg-[radial-gradient(circle_at_top_right,rgba(239,68,68,0.08),transparent_40%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0))]">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm w-fit">
              <Shield className="h-3.5 w-3.5 text-primary" />
              Global safety control
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
              Autopilot safety &amp; global lock
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-7 max-w-2xl">
              Instantly enable or disable all automated actions across every connected cloud account.
            </p>
          </div>
        </div>
      </div>

      {/* MAIN CARD */}
      <SectionCard
        title="Global Autopilot Safety"
        subtitle="This lock disables all automated actions across all cloud accounts."
        action={
          <StatusChip
            status={isEnabled ? "enabled" : "locked"}
            label={isEnabled ? "Enabled" : "Locked"}
            icon={isEnabled ? ShieldCheck : ShieldAlert}
          />
        }
      >
        <div className="space-y-6">
          {/* Optional SafetyBanner (if it adds extra info) */}
          <SafetyBanner safety={safety} />

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-2xl border border-border bg-muted/5">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-medium">
                  {isEnabled ? "Autopilot is active" : "Autopilot is locked"}
                </span>
                <StatusChip
                  status={isEnabled ? "enabled" : "locked"}
                  label={isEnabled ? "Active" : "Locked"}
                  icon={isEnabled ? CheckCircle2 : AlertTriangle}
                />
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {isEnabled
                  ? "Automated optimizations will run according to your policies."
                  : "All automated actions are paused. You can still view recommendations."}
              </p>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleToggle}
              disabled={toggling}
              className={`
                inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold shadow-lg transition
                ${
                  isEnabled
                    ? "bg-red-500 text-white shadow-red-500/20 hover:bg-red-600"
                    : "bg-emerald-500 text-white shadow-emerald-500/20 hover:bg-emerald-600"
                }
                disabled:opacity-70 disabled:cursor-not-allowed
              `}
            >
              {toggling ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating…
                </>
              ) : isEnabled ? (
                <>
                  <ShieldAlert className="h-4 w-4" />
                  Disable Autopilot
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" />
                  Enable Autopilot
                </>
              )}
            </motion.button>
          </div>

          {/* Additional safety details (if any) */}
          {safety.last_updated && (
            <div className="text-xs text-muted-foreground border-t border-border pt-4">
              Last updated: {new Date(safety.last_updated).toLocaleString()}
            </div>
          )}
        </div>
      </SectionCard>

      {/* Optional: more safety info or recent actions */}
      <SectionCard title="Recent safety events" subtitle="Audit log of safety changes.">
        <div className="rounded-[1.75rem] border border-dashed border-border bg-muted/10 p-8 text-center">
          <div className="text-lg font-medium">No recent events</div>
          <p className="mt-2 text-sm text-muted-foreground">
            Safety events will appear here when the lock is toggled or policies change.
          </p>
        </div>
      </SectionCard>
    </div>
  );
}