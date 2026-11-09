
// `src/pages/GPUs.jsx
import { useEffect, useMemo, useState } from "react";
import {
  Cpu,
  Loader2,
  Sparkles,
  TriangleAlert,
  ShieldCheck,
  Activity,
  Database,
} from "lucide-react";
import { getGPUInventory } from "../api/gpu.api";
import Card from "../components/ui/Card";
import Spinner from "../components/ui/Spinner";
import Badge from "../components/ui/Badge";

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

function SectionCard({ title, subtitle, children }) {
  return (
    <div className="rounded-[2rem] border border-border bg-card shadow-sm overflow-hidden">
      <div className="px-5 sm:px-6 py-5 border-b border-border bg-muted/20">
        <h2 className="text-lg sm:text-xl font-semibold tracking-tight">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground leading-6">{subtitle}</p>}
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
          <div className="font-medium">Loading GPU fleet</div>
          <div className="text-sm text-muted-foreground">Fetching inventory and utilization data…</div>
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
            <h2 className="text-xl font-semibold">We could not load GPU inventory</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{message}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusPill({ status }) {
  const tone =
    status === "running"
      ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
      : status === "stopped"
      ? "bg-muted/20 text-muted-foreground border-border"
      : "bg-amber-500/10 text-amber-600 border-amber-500/20";

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${tone}`}>
      {status}
    </span>
  );
}

export default function GPUs() {
  const [summary, setSummary] = useState(null);
  const [gpus, setGpus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;

    getGPUInventory()
      .then((data) => {
        if (!alive) return;
        setSummary(data.summary);
        setGpus(data.gpus || []);
      })
      .catch((err) => {
        console.error(err);
        if (!alive) return;
        setError("GPU inventory could not be loaded. Please refresh and try again.");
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
        label: "Total GPUs",
        value: summary?.total ?? 0,
        helper: "All tracked GPU instances across your fleet.",
        icon: <Cpu className="h-4 w-4" />,
      },
      {
        label: "Active",
        value: summary?.active ?? 0,
        helper: "Currently running and contributing to workloads.",
        icon: <Activity className="h-4 w-4" />,
      },
      {
        label: "Idle",
        value: summary?.idle ?? 0,
        helper: "Resources that may be candidates for optimization.",
        icon: <Database className="h-4 w-4" />,
      },
      {
        label: "Monthly cost",
        value: `$${summary?.monthly_cost ?? 0}`,
        helper: "Estimated monthly GPU spend for the tracked fleet.",
        icon: <Sparkles className="h-4 w-4" />,
      },
    ];
  }, [summary]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-8 pb-6">
      <div className="rounded-[2rem] border border-border bg-card shadow-sm overflow-hidden">
        <div className="px-5 sm:px-6 py-6 sm:py-7 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.12),transparent_40%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0))]">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm w-fit">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" />
              GPU fleet visibility
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
              The view of your GPU fleet, utilization, and cost.
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-7 max-w-2xl">
              Review what is active, what is idle, and how much your GPU footprint is costing, all from one clean operational dashboard.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {metrics.map((item) => (
          <MetricCard key={item.label} {...item} />
        ))}
      </div>

      <SectionCard
        title="GPU instances"
        subtitle="A detailed inventory with utilization, status, cost, and attachment context."
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-[0.18em] text-muted-foreground border-b border-border">
                <th className="pb-3 font-medium">Instance</th>
                <th className="pb-3 font-medium">Provider</th>
                <th className="pb-3 font-medium">Region</th>
                <th className="pb-3 font-medium">GPU Model</th>
                <th className="pb-3 font-medium">Memory</th>
                <th className="pb-3 font-medium">Utilization</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Attached To</th>
                <th className="pb-3 font-medium">Hourly Cost</th>
                <th className="pb-3 font-medium">Monthly Cost</th>
              </tr>
            </thead>
            <tbody>
              {gpus.map((gpu) => (
                <tr key={gpu.id} className="border-b border-border/60 last:border-b-0 hover:bg-muted/20 transition-colors">
                  <td className="py-4 font-medium">{gpu.name}</td>
                  <td className="py-4 text-muted-foreground">{gpu.provider}</td>
                  <td className="py-4 text-muted-foreground">{gpu.region}</td>
                  <td className="py-4 text-muted-foreground">{gpu.model}</td>
                  <td className="py-4 text-muted-foreground">{gpu.memory_gb ? `${gpu.memory_gb} GB` : "-"}</td>
                  <td className="py-4 text-muted-foreground">{gpu.utilization}%</td>
                  <td className="py-4"><StatusPill status={gpu.status} /></td>
                  <td className="py-4 text-muted-foreground">{gpu.attached_to || "-"}</td>
                  <td className="py-4 text-muted-foreground">${gpu.cost_per_hour}</td>
                  <td className="py-4 font-semibold">${gpu.monthly_cost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  );
}