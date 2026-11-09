// src/pages/Infra.jsx

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Cloud,
  Database,
  Loader2,
  Server,
  Sparkles,
  TriangleAlert,
  ShieldCheck,
} from "lucide-react";
import {
  getInfraOverview,
  getCloudAccounts,
  getRegions,
  getResources,
} from "../api/infra.api";
import Card from "../components/ui/Card";
import Spinner from "../components/ui/Spinner";

function MetricCard({ label, value, helper, icon }) {
  return (
    <div className="rounded-[1.75rem] border border-border bg-card p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
          <span className="text-primary">{icon}</span>
          <span>{label}</span>
        </div>
        <div className="text-2xl sm:text-3xl font-semibold tracking-tight">{value}</div>
        {helper && <p className="text-sm text-muted-foreground leading-6">{helper}</p>}
      </div>
    </div>
  );
}

function Panel({ title, subtitle, children, action }) {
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
          <div className="font-medium">Loading infrastructure</div>
          <div className="text-sm text-muted-foreground">Fetching accounts, regions, and resources…</div>
        </div>
      </div>
    </div>
  );
}

function ErrorState({ message }) {
  return (
    <div className="min-h-[50vh] flex items-center justify-center px-4">
      <div className="w-full max-w-xl rounded-[2rem] border border-red-500/20 bg-red-500/10 p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-600 shrink-0">
            <TriangleAlert className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">We could not load infrastructure data</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{message}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusPill({ status }) {
  const tone =
    status === "connected" || status === "running"
      ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
      : status === "failed"
      ? "bg-red-500/10 text-red-600 border-red-500/20"
      : "bg-muted/20 text-muted-foreground border-border";

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${tone}`}>
      {status}
    </span>
  );
}

export default function Infra() {
  const [overview, setOverview] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [regions, setRegions] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;

    Promise.all([getInfraOverview(), getCloudAccounts(), getRegions(), getResources()])
      .then(([o, a, r, res]) => {
        if (!alive) return;
        setOverview(o);
        setAccounts(a.results || a || []);
        setRegions(r.results || r || []);
        setResources(res.results || res || []);
      })
      .catch((err) => {
        console.error(err);
        if (!alive) return;
        setError("Infrastructure data could not be loaded. Please refresh and try again.");
      })
      .finally(() => {
        if (!alive) return;
        setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  const metrics = useMemo(() => {
    return [
      {
        label: "Accounts",
        value: overview?.accounts ?? 0,
        helper: "Connected cloud organizations under management.",
        icon: <Cloud className="h-4 w-4" />,
      },
      {
        label: "Regions",
        value: overview?.regions ?? 0,
        helper: "Geographic deployment locations currently in scope.",
        icon: <Server className="h-4 w-4" />,
      },
      {
        label: "Resources",
        value: overview?.resources ?? 0,
        helper: "Infrastructure assets tracked across your environment.",
        icon: <Database className="h-4 w-4" />,
      },
      {
        label: "Monthly cost",
        value: `$${overview?.monthly_cost ?? 0}`,
        helper: "Estimated total spend across the managed footprint.",
        icon: <Sparkles className="h-4 w-4" />,
      },
    ];
  }, [overview]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-8 pb-6">
      <div className="rounded-[2rem] border border-border bg-card shadow-sm overflow-hidden">
        <div className="px-5 sm:px-6 py-6 sm:py-7 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.12),transparent_40%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0))]">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
            <div className="space-y-3 max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm w-fit">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                Infrastructure visibility
              </div>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
                A premium view of your cloud footprint, cost, and inventory.
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground leading-7 max-w-2xl">
                Track accounts, regions, and resources across your environment with a clean, trusted interface designed for operational clarity.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {metrics.map((item) => (
          <MetricCard key={item.label} {...item} />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Panel
          title="Cloud accounts"
          subtitle="All connected accounts and their current status in one place."
          action={
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground">
              <ArrowUpRight className="h-3.5 w-3.5 text-primary" />
              Live inventory
            </div>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-[0.18em] text-muted-foreground border-b border-border">
                  <th className="pb-3 font-medium">Name</th>
                  <th className="pb-3 font-medium">Provider</th>
                  <th className="pb-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((acc) => (
                  <tr key={acc.id} className="border-b border-border/60 last:border-b-0 hover:bg-muted/20 transition-colors">
                    <td className="py-4 font-medium">{acc.name}</td>
                    <td className="py-4 text-muted-foreground">{acc.provider}</td>
                    <td className="py-4"><StatusPill status={acc.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel
          title="Regions"
          subtitle="Operational regions currently observed by the platform."
          action={
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              Region aware
            </div>
          }
        >
          {regions.length ? (
            <div className="flex flex-wrap gap-2">
              {regions.map((region) => (
                <span
                  key={region.id || region.name}
                  className="inline-flex items-center rounded-full border border-border bg-muted/20 px-3 py-1.5 text-sm text-muted-foreground"
                >
                  {region.name || region.region || region}
                </span>
              ))}
            </div>
          ) : (
            <div className="rounded-[1.5rem] border border-dashed border-border bg-muted/10 p-8 text-center text-muted-foreground">
              No regions available.
            </div>
          )}
        </Panel>
      </div>

      <Panel
        title="Resources"
        subtitle="The resources below are tracked for visibility, policy enforcement, and optimization opportunities."
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-[0.18em] text-muted-foreground border-b border-border">
                <th className="pb-3 font-medium">Name</th>
                <th className="pb-3 font-medium">Type</th>
                <th className="pb-3 font-medium">Region</th>
                <th className="pb-3 font-medium">Cost</th>
              </tr>
            </thead>
            <tbody>
              {resources.map((r) => (
                <tr key={r.id} className="border-b border-border/60 last:border-b-0 hover:bg-muted/20 transition-colors">
                  <td className="py-4 font-medium">{r.name}</td>
                  <td className="py-4 text-muted-foreground">{r.type}</td>
                  <td className="py-4 text-muted-foreground">{r.region}</td>
                  <td className="py-4 font-semibold">${r.monthly_cost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}