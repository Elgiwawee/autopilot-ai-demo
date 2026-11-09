// src/pages/Overview.jsx

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BarChart3,
  Clock3,
  Cloud,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  Loader2,
} from "lucide-react";
import { fetchOverview } from "../api/overview.api";

import KPI from "../components/ui/KPI";
import AutopilotBadge from "../components/ui/AutopilotBadge";
import CostTrendChart from "../components/ui/CostTrendChart";
import RecentActions from "../components/ui/RecentActions";

function StatCard({ icon, title, value, helper, tone = "text-primary" }) {
  return (
    <div className="rounded-[1.75rem] border border-border bg-card p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
            <span className={tone}>{icon}</span>
            <span>{title}</span>
          </div>
          <div className="text-2xl sm:text-3xl font-semibold tracking-tight">{value}</div>
          {helper && <p className="text-sm text-muted-foreground leading-6">{helper}</p>}
        </div>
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
    <div className="min-h-[55vh] flex items-center justify-center">
      <div className="rounded-[2rem] border border-border bg-card px-6 py-5 shadow-sm flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <div>
          <div className="font-medium">Loading your overview</div>
          <div className="text-sm text-muted-foreground">Fetching the latest optimization data…</div>
        </div>
      </div>
    </div>
  );
}

function ErrorState({ error }) {
  return (
    <div className="min-h-[55vh] flex items-center justify-center px-4">
      <div className="w-full max-w-xl rounded-[2rem] border border-red-500/20 bg-red-500/10 p-6 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="h-12 w-12 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-600 shrink-0">
            <TriangleAlert className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">We could not load the overview</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{error}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OverviewPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    fetchOverview()
      .then((res) => {
        if (!alive) return;
        setData(res);
      })
      .catch(() => {
        if (!alive) return;
        setError("Failed to load overview data. Please refresh the page and try again.");
      })
      .finally(() => {
        if (!alive) return;
        setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  const kpis = useMemo(() => {
    if (!data?.kpis) return [];

    return [
      {
        title: "Monthly savings",
        value: `$${data.kpis.monthly_savings}`,
        helper: "Estimated savings this month across active resources.",
        icon: <Sparkles className="h-4 w-4" />,
      },
      {
        title: "Lifetime savings",
        value: `$${data.kpis.lifetime_savings}`,
        helper: "Total value identified and preserved over time.",
        icon: <BarChart3 className="h-4 w-4" />,
      },
      {
        title: "GPUs managed",
        value: data.kpis.gpu_count,
        helper: "Tracked compute assets currently in scope.",
        icon: <Cloud className="h-4 w-4" />,
      },
      {
        title: "Active optimizations",
        value: data.kpis.active_optimizations,
        helper: "Recommendations and actions currently under management.",
        icon: <ShieldCheck className="h-4 w-4" />,
      },
    ];
  }, [data]);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState error={error} />;
  if (!data) return null;

  return (
    <div className="space-y-8 pb-6">
      {/* HERO HEADER */}
      <div className="rounded-[2rem] border border-border bg-card shadow-sm overflow-hidden">
        <div className="relative px-5 sm:px-6 py-6 sm:py-7 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.12),transparent_40%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0))]">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5">
            <div className="space-y-4 max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm w-fit">
                <Clock3 className="h-3.5 w-3.5 text-primary" />
                Real-time optimization overview
              </div>
              <div>
                <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
                  Cloud savings, operational clarity, and policy control in one place.
                </h1>
                <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-7 max-w-2xl">
                  Monitor spend, review recommendations, and keep your cloud strategy aligned with the controls your team already trusts.
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <AutopilotBadge autopilot={data.autopilot} />
            </div>
          </div>
        </div>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {kpis.map((item) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35 }}
          >
            <StatCard {...item} />
          </motion.div>
        ))}
      </div>

      {/* CHART + ACTIONS */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Panel
          title="Cost trend"
          subtitle="Track how your cloud spend is evolving over time and spot improvement patterns early."
          action={
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground">
              <ArrowUpRight className="h-3.5 w-3.5 text-primary" />
              Trend updated continuously
            </div>
          }
        >
          <div className="min-h-[320px]">
            <CostTrendChart data={data.cost_trend} />
          </div>
        </Panel>

        <Panel
          title="Recent actions"
          subtitle="See the latest optimization activity, approvals, and changes in one clean timeline."
          action={
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-2 text-xs font-medium text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              Audit ready
            </div>
          }
        >
          <RecentActions actions={data.recent_actions} />
        </Panel>
      </div>
    </div>
  );
}

