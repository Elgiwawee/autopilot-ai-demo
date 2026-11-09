// src/pages/Settings.jsx
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

import AppLayout from "../../components/layout/AppLayout";

import {
  Shield,
  Sparkles,
  Loader2,
  AlertTriangle,
  RefreshCcw,
  CheckCircle2,
  Cloud,
  Settings as SettingsIcon,
} from "lucide-react";

// --------------------------------------------
// Reusable Premium Components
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

function LoadingState({ message = "Loading settings…" }) {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="rounded-[2rem] border border-border bg-card px-6 py-5 shadow-sm flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <div>
          <div className="font-medium">Loading settings</div>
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
            <h2 className="text-xl font-semibold">Settings could not be loaded</h2>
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

function ModeBadge({ mode }) {
  const config = {
    safe: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600",
    balanced: "border-blue-500/20 bg-blue-500/10 text-blue-600",
    aggressive: "border-red-500/20 bg-red-500/10 text-red-600",
  };
  const className = config[mode] || "border-border bg-muted/20 text-muted-foreground";
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${className}`}>
      {mode?.charAt(0).toUpperCase() + mode?.slice(1) || "Unknown"}
    </span>
  );
}

// --------------------------------------------
// Main Component
// --------------------------------------------
export default function AutopilotSettingsPage() {
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null); // track which setting is being updated

  // Load settings
  async function loadSettings() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/autopilot-settings/", {
        headers: { Authorization: `Bearer ${localStorage.token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setSettings(data);
    } catch (err) {
      console.error(err);
      setError("Settings could not be loaded. Please refresh and try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSettings();
  }, []);

  // Update a setting
  async function updateSetting(accountId, field, value) {
    // Find the current setting to get the full object
    const current = settings.find((s) => s.cloud_account === accountId);
    if (!current) return;

    // Optimistic update
    const updatedSetting = {
      ...current,
      [field]: value,
    };
    setSettings((prev) =>
      prev.map((s) => (s.cloud_account === accountId ? updatedSetting : s))
    );

    // Show saving indicator
    setUpdatingId(accountId);
    setSaving(true);

    try {
      const res = await fetch("/api/v1/autopilot-settings/", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cloud_account: accountId,
          mode: field === "mode" ? value : current.mode,
          max_risk_allowed: field === "risk" ? value : current.max_risk_allowed,
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      // Optionally re-fetch to get server-side updates
      // But we already have optimistic update, so just toast success
      toast.success(`Updated ${accountId}`);
    } catch (err) {
      console.error(err);
      toast.error(`Failed to update ${accountId}`);
      // Revert optimistic update (optional)
      // For simplicity, we reload settings to be safe
      await loadSettings();
    } finally {
      setSaving(false);
      setUpdatingId(null);
    }
  }

  if (loading) return <LoadingState message="Fetching cloud settings…" />;
  if (error) return <ErrorState message={error} onRetry={loadSettings} />;

  return (
    <div className="space-y-8 pb-6">
      {/* HERO */}
      <div className="rounded-[2rem] border border-border bg-card shadow-sm overflow-hidden">
        <div className="px-5 sm:px-6 py-6 sm:py-7 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.10),transparent_40%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0))]">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm w-fit">
              <SettingsIcon className="h-3.5 w-3.5 text-primary" />
              Per‑account configuration
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
              Autopilot Settings
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-7 max-w-2xl">
              Customize the behavior of Autopilot for each cloud account — choose the risk tolerance
              and execution mode.
            </p>
          </div>
        </div>
      </div>

      {/* SETTINGS LIST */}
      <SectionCard
        title="Cloud accounts"
        subtitle="Adjust risk threshold and mode per account."
        action={
          <span className="inline-flex items-center rounded-full border border-border bg-muted/20 px-2.5 py-1 text-xs font-medium text-muted-foreground">
            {settings.length} accounts
          </span>
        }
      >
        {settings.length === 0 ? (
          <div className="rounded-[1.75rem] border border-dashed border-border bg-muted/10 p-8 text-center">
            <Cloud className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <div className="text-lg font-medium">No cloud accounts found</div>
            <p className="mt-2 text-sm text-muted-foreground">
              Connect a cloud account to configure its Autopilot settings.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {settings.map((setting) => (
              <div
                key={setting.cloud_account}
                className="rounded-[1.75rem] border border-border bg-background p-5 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="space-y-2 min-w-0">
                    <div className="flex items-center gap-2">
                      <Cloud className="h-5 w-5 text-muted-foreground" />
                      <h3 className="font-semibold text-base sm:text-lg truncate">
                        {setting.cloud_account}
                      </h3>
                      <ModeBadge mode={setting.mode} />
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>
                        Risk threshold:{" "}
                        <span className="font-medium text-foreground">
                          {setting.max_risk_allowed}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1">
                        Mode
                      </label>
                      <select
                        value={setting.mode}
                        onChange={(e) =>
                          updateSetting(setting.cloud_account, "mode", e.target.value)
                        }
                        disabled={updatingId === setting.cloud_account}
                        className="input transition-all duration-300 w-full sm:w-40"
                      >
                        <option value="safe">Safe</option>
                        <option value="balanced">Balanced</option>
                        <option value="aggressive">Aggressive</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-muted-foreground mb-1">
                        Risk
                      </label>
                      <input
                        type="number"
                        value={setting.max_risk_allowed}
                        onChange={(e) =>
                          updateSetting(setting.cloud_account, "risk", parseInt(e.target.value) || 0)
                        }
                        disabled={updatingId === setting.cloud_account}
                        className="input transition-all duration-300 w-full sm:w-24"
                        min={0}
                        step={1}
                      />
                    </div>
                    {updatingId === setting.cloud_account && (
                      <Loader2 className="h-5 w-5 animate-spin text-primary mt-2 sm:mt-0" />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </div>
  );
}