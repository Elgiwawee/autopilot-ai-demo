// src/pages/AuditLogsPage.jsx

import { useEffect, useMemo, useState } from "react";
import { Clock3, Loader2, ShieldCheck, TriangleAlert, Search, RefreshCcw } from "lucide-react";
import api from "../api/client";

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
          <div className="font-medium">Loading audit logs</div>
          <div className="text-sm text-muted-foreground">Fetching the latest tracked activity…</div>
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
            <h2 className="text-xl font-semibold">Audit logs could not be loaded</h2>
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

function StatusChip({ status }) {
  const isSuccess = String(status).toUpperCase() === "SUCCESS";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${
        isSuccess
          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600"
          : "border-red-500/20 bg-red-500/10 text-red-600"
      }`}
    >
      {status}
    </span>
  );
}

export default function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadLogs = async ({ soft = false } = {}) => {
    try {
      soft ? setRefreshing(true) : setLoading(true);
      setError(null);
      const res = await api.get("/audit-logs/");
      setLogs(res.data.logs || []);
    } catch (err) {
      console.error("Failed to load audit logs", err);
      setError("We could not load the audit trail right now. Please refresh and try again.");
    } finally {
      soft ? setRefreshing(false) : setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const filteredLogs = useMemo(() => {
    const value = query.trim().toLowerCase();
    if (!value) return logs;
    return logs.filter((log) => {
      const haystack = [log.actor, log.action, log.resource_id, log.status, log.timestamp]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(value);
    });
  }, [logs, query]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={() => loadLogs()} />;

  return (
    <div className="space-y-8 pb-6">
      <div className="rounded-[2rem] border border-border bg-card shadow-sm overflow-hidden">
        <div className="px-5 sm:px-6 py-6 sm:py-7 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.12),transparent_40%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0))]">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
            <div className="space-y-3 max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm w-fit">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                Audit-ready history
              </div>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
                A clear audit trail for every important action.
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground leading-7 max-w-2xl">
                Review activity across your platform with a clean, searchable log view built for visibility and accountability.
              </p>
            </div>

            <button
              onClick={() => loadLogs({ soft: true })}
              disabled={refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {refreshing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCcw className="h-4 w-4" />}
              {refreshing ? "Refreshing…" : "Refresh logs"}
            </button>
          </div>
        </div>
      </div>

      <SectionCard
        title="Audit logs"
        subtitle="Search by actor, action, resource, status, or time."
        action={
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search logs"
              className="w-full rounded-2xl border border-border bg-background pl-10 pr-4 py-2.5 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/10"
            />
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-[0.18em] text-muted-foreground border-b border-border">
                <th className="pb-3 font-medium">Time</th>
                <th className="pb-3 font-medium">Actor</th>
                <th className="pb-3 font-medium">Action</th>
                <th className="pb-3 font-medium">Resource</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length ? (
                filteredLogs.map((log, index) => (
                  <tr key={log.timestamp || index} className="border-b border-border/60 last:border-b-0 hover:bg-muted/20 transition-colors">
                    <td className="py-4 text-muted-foreground whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-4 font-medium">{log.actor}</td>
                    <td className="py-4 text-muted-foreground">{log.action}</td>
                    <td className="py-4 text-muted-foreground">{log.resource_id}</td>
                    <td className="py-4"><StatusChip status={log.status} /></td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-muted-foreground">
                    No audit logs match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}
