// src/pages/Billing.jsx
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

import { getBillingSummary, getInvoices, exportBilling } from "../api/billing.api";

import {
  CreditCard,
  DollarSign,
  TrendingUp,
  Calendar,
  FileText,
  Download,
  Sparkles,
  Loader2,
  AlertTriangle,
  RefreshCcw,
  CheckCircle2,
  Clock,
  XCircle,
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

function LoadingState({ message = "Loading billing data…" }) {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="rounded-[2rem] border border-border bg-card px-6 py-5 shadow-sm flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <div>
          <div className="font-medium">Loading billing</div>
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
            <h2 className="text-xl font-semibold">Billing data could not be loaded</h2>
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

function StatusBadge({ status }) {
  const config = {
    paid: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600",
    pending: "border-amber-500/20 bg-amber-500/10 text-amber-600",
    overdue: "border-red-500/20 bg-red-500/10 text-red-600",
    void: "border-gray-500/20 bg-gray-500/10 text-gray-500",
  };
  const iconMap = {
    paid: <CheckCircle2 className="h-3 w-3" />,
    pending: <Clock className="h-3 w-3" />,
    overdue: <XCircle className="h-3 w-3" />,
    void: <AlertTriangle className="h-3 w-3" />,
  };
  const className = config[status] || "border-border bg-muted/20 text-muted-foreground";
  const label = status?.charAt(0).toUpperCase() + status?.slice(1) || "Unknown";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium ${className}`}>
      {iconMap[status]}
      {label}
    </span>
  );
}

// --------------------------------------------
// Main Component
// --------------------------------------------
export default function Billing() {
  const [summary, setSummary] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [exporting, setExporting] = useState(null);

  async function loadBilling() {
    setError(null);
    setLoading(true);
    try {
      const [s, i] = await Promise.all([getBillingSummary(), getInvoices()]);
      setSummary(s);
      setInvoices(i);
    } catch (err) {
      console.error("Billing load failed", err);
      setError("Billing data could not be loaded. Please refresh and try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBilling();
  }, []);

  async function handleExport(invoiceId, format) {
    setExporting(invoiceId);
    try {
      const res = await exportBilling(invoiceId, format);
      const url = window.URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${invoiceId}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success(`Invoice exported as ${format.toUpperCase()}`);
    } catch (err) {
      console.error("Export failed", err);
      toast.error("Failed to export invoice");
    } finally {
      setExporting(null);
    }
  }

  if (loading) return <LoadingState message="Fetching billing summary and invoices…" />;
  if (error) return <ErrorState message={error} onRetry={loadBilling} />;
  if (!summary) return null;

  return (
    <div className="space-y-8 pb-6">
      {/* HERO */}
      <div className="rounded-[2rem] border border-border bg-card shadow-sm overflow-hidden">
        <div className="px-5 sm:px-6 py-6 sm:py-7 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.10),transparent_40%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0))]">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm w-fit">
              <CreditCard className="h-3.5 w-3.5 text-primary" />
              Usage &amp; billing
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
              Billing overview
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-7 max-w-2xl">
              Monitor your monthly spend, download invoices, and export billing data for your records.
            </p>
          </div>
        </div>
      </div>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="This Month"
          value={`$${summary.current_month}`}
          icon={<DollarSign className="h-5 w-5" />}
          color="emerald"
        />
        <SummaryCard
          label="Last Month"
          value={`$${summary.last_month}`}
          icon={<Calendar className="h-5 w-5" />}
          color="blue"
        />
        <SummaryCard
          label="Avg Monthly"
          value={`$${summary.average}`}
          icon={<TrendingUp className="h-5 w-5" />}
          color="amber"
        />
        <SummaryCard
          label="Forecast"
          value={`$${summary.forecast}`}
          icon={<Sparkles className="h-5 w-5" />}
          color="purple"
        />
      </div>

      {/* INVOICES */}
      <SectionCard
        title="Invoices"
        subtitle="Historical billing records and downloads."
        action={
          <span className="inline-flex items-center rounded-full border border-border bg-muted/20 px-2.5 py-1 text-xs font-medium text-muted-foreground">
            {invoices.length} invoices
          </span>
        }
      >
        {invoices.length === 0 ? (
          <div className="rounded-[1.75rem] border border-dashed border-border bg-muted/10 p-8 text-center">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <div className="text-lg font-medium">No invoices yet</div>
            <p className="mt-2 text-sm text-muted-foreground">
              Your invoices will appear here once billing is active.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground text-xs uppercase tracking-wider">
                  <th className="text-left py-3 px-2 font-medium">Invoice</th>
                  <th className="text-left py-3 px-2 font-medium">Month</th>
                  <th className="text-left py-3 px-2 font-medium">Amount</th>
                  <th className="text-left py-3 px-2 font-medium">Status</th>
                  <th className="text-left py-3 px-2 font-medium">Export</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-border/60 hover:bg-muted/5 transition">
                    <td className="py-3 px-2 font-medium">{inv.number}</td>
                    <td className="py-3 px-2 text-muted-foreground">{inv.month}</td>
                    <td className="py-3 px-2 font-semibold">${inv.amount}</td>
                    <td className="py-3 px-2">
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleExport(inv.id, "csv")}
                          disabled={exporting === inv.id}
                          className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/20 px-3 py-1 text-xs font-medium text-muted-foreground hover:bg-muted/40 transition disabled:opacity-50"
                        >
                          {exporting === inv.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Download className="h-3 w-3" />
                          )}
                          CSV
                        </button>
                        <button
                          onClick={() => handleExport(inv.id, "pdf")}
                          disabled={exporting === inv.id}
                          className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/20 px-3 py-1 text-xs font-medium text-muted-foreground hover:bg-muted/40 transition disabled:opacity-50"
                        >
                          {exporting === inv.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Download className="h-3 w-3" />
                          )}
                          PDF
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </div>
  );
}

// --------------------------------------------
// Sub‑components
// --------------------------------------------
function SummaryCard({ label, value, icon, color = "default" }) {
  const colorClasses = {
    default: "text-foreground",
    emerald: "text-emerald-500",
    blue: "text-blue-500",
    amber: "text-amber-500",
    purple: "text-purple-500",
    red: "text-red-500",
  };
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3">
        <div className={`${colorClasses[color]} opacity-80`}>{icon}</div>
        <div>
          <div className="text-sm text-muted-foreground">{label}</div>
          <div className={`text-2xl font-semibold ${colorClasses[color]}`}>{value}</div>
        </div>
      </div>
    </div>
  );
}