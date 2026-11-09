// src/pages/Savings.jsx
import { useEffect, useMemo, useState } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  Download,
  Sparkles,
  Loader2,
  ShieldCheck,
  TrendingUp,
  TriangleAlert,
} from "lucide-react";
import {
  getSavingsOverview,
  getSavingsTrend,
  getRecommendations,
  exportSavingsCSV,
} from "../api/savings.api";
import Card from "../components/ui/Card";
import Spinner from "../components/ui/Spinner";
import LineChart from "../components/ui/LineChart";

function MetricCard({ label, value, helper, icon }) {
  return (
    <div className="rounded-[1.75rem] border border-border bg-card p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
            <span className="text-primary">{icon}</span>
            <span>{label}</span>
          </div>
          <div className="text-2xl sm:text-3xl font-semibold tracking-tight">{value}</div>
          {helper && <p className="text-sm text-muted-foreground leading-6">{helper}</p>}
        </div>
      </div>
    </div>
  );
}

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
          <div className="font-medium">Loading savings dashboard</div>
          <div className="text-sm text-muted-foreground">Fetching your latest cost data…</div>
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
            <h2 className="text-xl font-semibold">We could not load savings data</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{message}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function RecommendationCard({ item }) {
  return (
    <div className="rounded-[1.5rem] border border-border bg-background p-4 sm:p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-base sm:text-lg">{item.title}</h3>
            <span className="inline-flex items-center rounded-full border border-border bg-muted/20 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
              {item.status}
            </span>
          </div>
          <p className="text-sm leading-6 text-muted-foreground max-w-3xl">{item.description}</p>
          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="rounded-full border border-border bg-muted/20 px-3 py-1">Cloud: {item.cloud}</span>
            <span className="rounded-full border border-border bg-muted/20 px-3 py-1">Resource: {item.resource}</span>
            <span className="rounded-full border border-border bg-muted/20 px-3 py-1">Confidence: {item.confidence}</span>
          </div>
        </div>
        <div className="shrink-0 rounded-2xl bg-primary/10 px-4 py-3 text-right">
          <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Estimated saving</div>
          <div className="mt-1 text-lg font-semibold text-primary">${item.savings}</div>
        </div>
      </div>
    </div>
  );
}

export default function Savings() {
  const [overview, setOverview] = useState(null);
  const [trend, setTrend] = useState([]);
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [o, t, r] = await Promise.all([
          getSavingsOverview(),
          getSavingsTrend(),
          getRecommendations(),
        ]);

        setOverview(o);
        setTrend(t || []);
        setRecs(r?.recommendations || []);
      } catch (err) {
        console.error(err);
        setError("Savings data could not be loaded. Please refresh and try again.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const metrics = useMemo(() => {
    return [
      {
        label: "Total saved",
        value: `$${overview?.lifetime?.total_saved ?? 0}`,
        helper: "Accumulated savings captured across all optimized resources.",
        icon: <Sparkles className="h-4 w-4" />,
      },
      {
        label: "Monthly savings",
        value: `$${overview?.current_month?.savings ?? 0}`,
        helper: "Current month savings based on active optimizations.",
        icon: <TrendingUp className="h-4 w-4" />,
      },
      {
        label: "Potential savings",
        value: `$${overview?.potential_monthly_savings ?? 0}`,
        helper: "Additional savings identified but not yet captured.",
        icon: <ArrowDownRight className="h-4 w-4" />,
      },
      {
        label: "Actions taken",
        value: overview?.lifetime?.actions_taken ?? 0,
        helper: "Approved or executed optimization actions to date.",
        icon: <ShieldCheck className="h-4 w-4" />,
      },
    ];
  }, [overview]);

  const download = async (fn, filename) => {
    try {
      setExporting(true);
      const res = await fn();
      const url = window.URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-8 pb-6">
      <div className="rounded-[2rem] border border-border bg-card shadow-sm overflow-hidden">
        <div className="px-5 sm:px-6 py-6 sm:py-7 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.12),transparent_40%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0))]">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
            <div className="space-y-3 max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm w-fit">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                Savings intelligence
              </div>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
                A clear view of savings, opportunities, and optimization progress.
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground leading-7 max-w-2xl">
                Review what has been saved, what can still be improved, and what actions are waiting for approval.
              </p>
            </div>
            <button
              onClick={() => download(exportSavingsCSV, "savings.csv")}
              disabled={exporting}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
              {exporting ? "Exporting…" : "Export CSV"}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {metrics.map((item) => (
          <MetricCard key={item.label} {...item} />
        ))}
      </div>

      <SectionCard
        title="Savings trend"
        subtitle="Monitor your cost curve over time and identify whether savings are accelerating or flattening."
      >
        <div className="min-h-[320px]">
          <LineChart data={trend} xKey="date" yKey="cost" />
        </div>
      </SectionCard>

      <SectionCard
        title="Recommendations"
        subtitle="Prioritized suggestions with expected savings, confidence, and status at a glance."
        action={
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            Policy-aware
          </div>
        }
      >
        <div className="space-y-4">
          {recs.length ? (
            recs.map((r) => <RecommendationCard key={r.id} item={r} />)
          ) : (
            <div className="rounded-[1.5rem] border border-dashed border-border bg-muted/10 p-8 text-center text-muted-foreground">
              No recommendations are available right now.
            </div>
          )}
        </div>
      </SectionCard>
    </div>
  );
}
