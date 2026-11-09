// src/pages/settings/CloudAccounts.jsx
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  fetchCloudAccounts,
  createCloudAccount,
  verifyCloudAccount,
  markCloudAccountDeploymentOpened,
  retryCloudAccountDiscovery,
  disableCloudAccount,
} from "../../api/cloudAccounts";
import { useOrg } from "../../context/OrgContext";
import {
  Cloud,
  Shield,
  ShieldAlert,
  Bot,
  Plus,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  PauseCircle,
  X,
  ChevronRight,
  ExternalLink,
  Info,
  CircleCheckBig,
  CircleDashed,
  Copy,
  Sparkles,
  LockKeyhole,
  RefreshCcw,
} from "lucide-react";

// --------------------------------------------
// Reusable Components (mirroring Optimizer style)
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

function LoadingState({ message = "Loading cloud accounts…" }) {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="rounded-[2rem] border border-border bg-card px-6 py-5 shadow-sm flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <div>
          <div className="font-medium">Loading accounts</div>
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
            <h2 className="text-xl font-semibold">Could not load cloud accounts</h2>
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
  const normalized = String(status || "").toLowerCase();
  const tone =
    normalized === "connected" || normalized === "active"
      ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600"
      : normalized === "pending" || normalized === "verifying"
      ? "border-amber-500/20 bg-amber-500/10 text-amber-600"
      : normalized === "failed" || normalized === "verification_failed"
      ? "border-red-500/20 bg-red-500/10 text-red-600"
      : "border-border bg-muted/20 text-muted-foreground";

  const label =
    normalized === "connected" || normalized === "active"
      ? "Connected"
      : normalized === "pending"
      ? "Pending"
      : normalized === "verifying"
      ? "Verifying"
      : normalized === "failed" || normalized === "verification_failed"
      ? "Failed"
      : status || "Unknown";

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${tone}`}>
      {(normalized === "pending" || normalized === "verifying") && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
      {(normalized === "connected" || normalized === "active") && <CheckCircle2 className="h-3 w-3 mr-1" />}
      {(normalized === "failed" || normalized === "verification_failed") && <AlertTriangle className="h-3 w-3 mr-1" />}
      {label}
    </span>
  );
}

function DeploymentBadge({ status }) {
  const config = {
    connected: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600",
    verifying: "border-blue-500/20 bg-blue-500/10 text-blue-600",
    waiting_for_deployment: "border-amber-500/20 bg-amber-500/10 text-amber-600",
    verification_failed: "border-red-500/20 bg-red-500/10 text-red-600",
    verification_not_implemented: "border-border bg-muted/20 text-muted-foreground",
  };
  const labelMap = {
    connected: "Connected",
    verifying: "Verifying",
    waiting_for_deployment: "Awaiting deployment",
    verification_failed: "Verification failed",
    verification_not_implemented: "Manual review",
  };
  const className = config[status] || "border-border bg-muted/20 text-muted-foreground";
  const label = labelMap[status] || status || "Unknown";
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${className}`}>
      {status === "verifying" && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
      {label}
    </span>
  );
}

function ModeBadge({ mode }) {
  const normalized = String(mode || "RECOMMEND").toUpperCase();
  const config = {
    AUTO_AGGRESSIVE: "bg-red-500/10 text-red-600",
    AUTO_SAFE: "bg-primary/20 text-primary",
    MANUAL_APPLY: "bg-blue-500/10 text-blue-600",
    RECOMMEND: "bg-yellow-500/10 text-yellow-600",
    OFF: "bg-muted/20 text-muted-foreground",
  };
  const iconMap = {
    AUTO_AGGRESSIVE: <ShieldAlert size={14} />,
    AUTO_SAFE: <Bot size={14} />,
    MANUAL_APPLY: <Shield size={14} />,
    RECOMMEND: <ShieldAlert size={14} />,
    OFF: <Shield size={14} />,
  };
  const className = config[normalized] || config.RECOMMEND;
  const label = normalized.replaceAll("_", " ").toLowerCase();
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-[11px] font-medium ${className}`}>
      {iconMap[normalized] || iconMap.RECOMMEND}
      {label.charAt(0).toUpperCase() + label.slice(1)}
    </span>
  );
}

function DiscoveryBadge({ status }) {
  const normalized = String(status || "pending").toLowerCase();
  const tone = normalized === "completed" || normalized === "connected"
    ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-600"
    : normalized === "failed"
    ? "border-red-500/20 bg-red-500/10 text-red-600"
    : "border-blue-500/20 bg-blue-500/10 text-blue-600";
  const label = normalized === "completed" || normalized === "connected" ? "Discovery complete" : normalized === "failed" ? "Discovery failed" : normalized.replaceAll("_", " ");
  return <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${tone}`}>{label}</span>;
}

// --------------------------------------------
// Constants & helpers
// --------------------------------------------
const PROVIDER_GUIDES = {
  aws: {
    title: "Connect AWS with Autopilot",
    subtitle: "Autopilot generates the CloudFormation stack, External ID, and launch link automatically.",
    accountLabel: "AWS Account ID",
    sample: "123456789012",
    steps: [
      "Enter your AWS account ID.",
      "Autopilot generates the CloudFormation deployment and External ID.",
      "Open the generated stack in AWS and create the IAM role.",
      "Return here and click Verify Connection.",
      "Autopilot confirms access and starts discovery automatically.",
    ],
    tip: "You only provide the AWS account ID. The rest is generated for you.",
  },
  azure: {
    title: "Connect Azure with Autopilot",
    subtitle: "Autopilot generates the Azure Lighthouse deployment automatically.",
    accountLabel: "Azure Subscription ID",
    sample: "2f8f1b7d-1234-4b7a-9f8a-111111111111",
    steps: [
      "Enter your Azure subscription ID.",
      "Autopilot generates the Lighthouse deployment package.",
      "Open the generated deployment in Azure and approve it.",
      "Return to Autopilot and review the deployment status.",
      "Autopilot is ready to discover resources once the deployment is active.",
    ],
    tip: "You only provide the subscription ID. Autopilot handles the deployment package.",
  },
  gcp: {
    title: "Connect GCP with Autopilot",
    subtitle: "Autopilot generates the Infrastructure Manager deployment automatically.",
    accountLabel: "GCP Project ID",
    sample: "autopilotops-prod-123456",
    steps: [
      "Enter your GCP project ID.",
      "Autopilot generates the Terraform deployment package.",
      "Open the deployment in Infrastructure Manager.",
      "Apply the package and return to Autopilot.",
      "Autopilot will begin discovery when the deployment is ready.",
    ],
    tip: "You only provide the project ID. Autopilot prepares the deployment package.",
  },
};

const INITIAL_FORM = {
  provider_code: "aws",
  account_identifier: "",
  mode: "RECOMMEND",
};

const MODE_OPTIONS = [
  { value: "RECOMMEND", label: "Recommend — read-only insights" },
  { value: "MANUAL_APPLY", label: "Manual Apply — confirm each change" },
  { value: "AUTO_SAFE", label: "Auto Safe — execute within policy" },
  { value: "AUTO_AGGRESSIVE", label: "Auto Aggressive — wider policy scope" },
];

const IDENTIFIER_RULES = {
  aws: { test: (value) => /^\d{12}$/.test(value), message: "AWS account ID must be exactly 12 digits." },
  azure: { test: (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value), message: "Azure subscription ID must be a valid UUID." },
  gcp: { test: (value) => /^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(value), message: "GCP project ID must be 6–30 lowercase characters, digits, or hyphens." },
};

function providerMeta(code) {
  return PROVIDER_GUIDES[code] || PROVIDER_GUIDES.aws;
}

function formatDate(value) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString();
  } catch {
    return "—";
  }
}

// --------------------------------------------
// Main Page Component
// --------------------------------------------
export default function CloudAccountsPage() {
  const { organization } = useOrg();
  const canManageCloudAccounts = ["OWNER", "ADMIN"].includes(String(organization?.role || "").toUpperCase());
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [verifyingId, setVerifyingId] = useState(null);

  const [form, setForm] = useState(INITIAL_FORM);
  const [touched, setTouched] = useState({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const [recentDeployment, setRecentDeployment] = useState(null);

  // Load accounts
  const loadAccounts = async () => {
    setError(null);
    setLoading(true);
    try {
      const data = await fetchCloudAccounts();
      setAccounts(data);
    } catch (err) {
      console.error(err);
      setError("Could not load cloud accounts. Please refresh and try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  // Stats
  const stats = useMemo(() => {
    const total = accounts.length;
    const connected = accounts.filter((a) => a.status === "connected" || a.status === "active").length;
    const pending = accounts.filter((a) => a.status === "pending").length;
    const failed = accounts.filter((a) => a.status === "failed" || a.discovery_status === "failed").length;
    return { total, connected, pending, failed };
  }, [accounts]);

  // Form validation
  const guide = providerMeta(form.provider_code);
  const errors = useMemo(() => {
    const next = {};
    const identifier = String(form.account_identifier || "").trim();
    if (!identifier) {
      next.account_identifier = `${guide.accountLabel} is required.`;
    } else if (!IDENTIFIER_RULES[form.provider_code].test(identifier)) {
      next.account_identifier = IDENTIFIER_RULES[form.provider_code].message;
    }
    return next;
  }, [form.account_identifier, guide.accountLabel]);

  const requiredFields = useMemo(() => ["account_identifier"], []);
  const missingFields = useMemo(() => {
    return requiredFields.filter((key) => !String(form[key] || "").trim());
  }, [form, requiredFields]);

  const readiness = useMemo(() => {
    const total = requiredFields.length;
    const filled = total - missingFields.length;
    return {
      total,
      filled,
      complete: total > 0 && missingFields.length === 0 && Object.keys(errors).length === 0,
      percent: total === 0 ? 0 : Math.round((filled / total) * 100),
    };
  }, [requiredFields, missingFields, errors]);

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setTouched({});
    setSubmitAttempted(false);
    setShowGuide(true);
  };

  const closeModal = () => {
    setShowModal(false);
    resetForm();
  };

  const markTouched = (key) => {
    setTouched((prev) => ({ ...prev, [key]: true }));
  };

  const showError = (key) => {
    return (touched[key] || submitAttempted) && errors[key];
  };

  // Handlers
  const handleCreate = async (e) => {
    e.preventDefault();
    if (!canManageCloudAccounts) return;
    setSubmitAttempted(true);
    if (!readiness.complete) return;

    setSubmitting(true);
    try {
      const payload = {
        provider_code: form.provider_code,
        account_identifier: form.account_identifier.trim(),
        mode: form.mode,
      };
      const created = await createCloudAccount(payload);
      setAccounts((prev) => [created, ...prev]);
      setRecentDeployment({
        ...created,
        account_identifier: created.account_identifier,
        provider_code: created.provider_code,
        launch_url: created?.deployment?.launch_url || created?.cloudformation_url || "",
        stack_name: created?.deployment?.stack_name || created?.cloudformation_stack_name || "",
        template_url: created?.deployment?.template_url || "",
        external_id: created?.deployment?.external_id || created?.external_id || "",
        notes: created?.deployment?.notes || "",
        status: created.status,
        deployment_status: created.deployment_status,
      });
      closeModal();
    } catch (err) {
      console.error(err);
      // You could replace with a toast notification
      alert(err?.response?.data?.detail || err?.response?.data?.error || "Failed to connect cloud account");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (account) => {
    if (!canManageCloudAccounts) return;
    if (!account?.id) return;
    setVerifyingId(account.id);
    try {
      const verified = await verifyCloudAccount(account.id);
      setAccounts((prev) =>
        prev.map((item) =>
          item.id === account.id
            ? { ...item, ...verified }
            : item
        )
      );
      setRecentDeployment((prev) =>
        prev && prev.id === account.id
          ? { ...prev, ...verified }
          : prev
      );
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.detail || err?.response?.data?.error || "Verification failed");
    } finally {
      setVerifyingId(null);
    }
  };

  const handleDisable = async (id) => {
    if (!canManageCloudAccounts) return;
    if (!window.confirm("Disable this cloud account?")) return;
    try {
      await disableCloudAccount(id);
      setAccounts((prev) => prev.filter((acc) => acc.id !== id));
    } catch (err) {
      console.error(err);
      alert("Failed to disable cloud account");
    }
  };

  const openDeployment = async (url, account) => {
    if (!url) return;
    try {
      if (account?.id) {
        const updated = await markCloudAccountDeploymentOpened(account.id);
        setAccounts((previous) => previous.map((item) => item.id === account.id ? { ...item, ...updated } : item));
      }
    } catch (openError) {
      console.error(openError);
    }
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleRetryDiscovery = async (account) => {
    if (!canManageCloudAccounts || !account?.id) return;
    setVerifyingId(account.id);
    try {
      const updated = await retryCloudAccountDiscovery(account.id);
      setAccounts((previous) => previous.map((item) => item.id === account.id ? { ...item, ...updated } : item));
    } catch (retryError) {
      console.error(retryError);
      alert("Discovery could not be restarted. Please try again.");
    } finally {
      setVerifyingId(null);
    }
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // silent
    }
  };

  // --------------------------------------------
  // Render
  // --------------------------------------------
  if (loading) return <LoadingState message="Fetching cloud accounts…" />;
  if (error) return <ErrorState message={error} onRetry={loadAccounts} />;

  return (
    <div className="space-y-8 pb-6">
      {/* HERO */}
      <div className="rounded-[2rem] border border-border bg-card shadow-sm overflow-hidden">
        <div className="px-5 sm:px-6 py-6 sm:py-7 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.12),transparent_40%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0))]">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="space-y-3 max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm w-fit">
                <Cloud className="h-3.5 w-3.5 text-primary" />
                Cloud infrastructure
              </div>
              <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
                Connect and manage cloud environments
              </h1>
              <p className="text-sm sm:text-base text-muted-foreground leading-7 max-w-2xl">
                Autopilot generates deployment packages for AWS, Azure, and GCP — you only provide the account ID.
              </p>
            </div>
            <button
              onClick={() => canManageCloudAccounts && setShowModal(true)}
              disabled={!canManageCloudAccounts}
              className="shrink-0 inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {canManageCloudAccounts ? <Plus size={16} /> : <LockKeyhole size={16} />}
              {canManageCloudAccounts ? "Connect Account" : "Viewer read-only"}
            </button>
          </div>
        </div>
      </div>

      {!canManageCloudAccounts && (
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-700">
          Cloud connections are read-only for viewers. Switch to an owner or admin organization to manage provider access.
        </div>
      )}

      {/* STATS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Accounts" value={stats.total} icon={<Cloud size={20} />} />
        <StatCard label="Connected" value={stats.connected} color="emerald" icon={<CheckCircle2 size={20} />} />
        <StatCard label="Pending" value={stats.pending} color="amber" icon={<Loader2 size={20} className="animate-spin" />} />
        <StatCard label="Failed" value={stats.failed} color="red" icon={<AlertTriangle size={20} />} />
      </div>

      {/* RECENT DEPLOYMENT PREVIEW */}
      {recentDeployment && (
        <SectionCard
          title="Deployment package generated"
          subtitle="Open the deployment in your cloud provider and verify access."
        >
          <DeploymentPreview
            deployment={recentDeployment}
            onVerify={handleVerify}
            verifyingId={verifyingId}
            onOpenDeployment={openDeployment}
            onCopy={copyText}
            canManage={canManageCloudAccounts}
          />
        </SectionCard>
      )}

      {/* ACCOUNTS LIST */}
      <SectionCard
        title="Connected accounts"
        subtitle="Manage your cloud integrations and their status."
        action={
          accounts.length > 0 && (
            <button
              onClick={() => setShowModal(true)}
              disabled={!canManageCloudAccounts}
              className="inline-flex items-center gap-2 rounded-2xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5"
            >
              <Plus size={16} />
              Add
            </button>
          )
        }
      >
        {accounts.length === 0 ? (
          <div className="rounded-[1.75rem] border border-dashed border-border bg-muted/10 p-8 text-center">
            <Cloud className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <div className="text-lg font-medium">No cloud accounts connected</div>
            <p className="mt-2 text-sm text-muted-foreground">
              Connect your first cloud environment to start optimizing.
            </p>
            <button
              onClick={() => setShowModal(true)}
              disabled={!canManageCloudAccounts}
              className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5"
            >
              <Plus size={16} />
              Connect Account
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {accounts.map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                onVerify={handleVerify}
                onDisable={handleDisable}
                verifyingId={verifyingId}
                onOpenDeployment={openDeployment}
                onRetryDiscovery={handleRetryDiscovery}
                canManage={canManageCloudAccounts}
              />
            ))}
          </div>
        )}
      </SectionCard>

      {/* CONNECT MODAL */}
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div
              className="fixed inset-0 z-50 bg-black/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
            />
            <motion.div
              className="fixed inset-y-0 right-0 z-50 flex w-full max-w-6xl border-l border-border bg-background shadow-2xl"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
            >
              <div className="flex-1 overflow-y-auto p-6 md:p-8">
                <div className="mb-6 flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">Connect Cloud Account</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Deploy the provider package and verify access from one flow.
                    </p>
                  </div>
                  <button
                    onClick={closeModal}
                    className="rounded-full p-2 transition hover:bg-muted/20"
                    aria-label="Close"
                  >
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleCreate} className="space-y-6">
                  {/* Provider selection */}
                  <div>
                    <label className="block text-sm font-medium mb-1">Cloud Provider</label>
                    <select
                      className="input w-full transition-all duration-300"
                      value={form.provider_code}
                      onChange={(e) => {
                        setForm({
                          ...INITIAL_FORM,
                          provider_code: e.target.value,
                        });
                        setTouched({});
                        setSubmitAttempted(false);
                        setShowGuide(true);
                      }}
                    >
                      <option value="aws">AWS</option>
                      <option value="azure">Azure</option>
                      <option value="gcp">GCP</option>
                    </select>
                  </div>

                  {/* Account identifier */}
                  <div>
                    <label className="block text-sm font-medium mb-1">{guide.accountLabel}</label>
                    <input
                      className={`input w-full transition-all duration-300 ${
                        showError("account_identifier") ? "border-red-500 ring-1 ring-red-500/30" : ""
                      }`}
                      placeholder={guide.sample}
                      value={form.account_identifier}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          account_identifier: e.target.value,
                        })
                      }
                      onBlur={() => markTouched("account_identifier")}
                    />
                    {showError("account_identifier") && (
                      <p className="mt-1 text-xs text-red-500">{errors.account_identifier}</p>
                    )}
                    <div className="mt-3 rounded-2xl border border-border bg-background p-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-full bg-primary/10 p-2 text-primary">
                          <Info size={16} />
                        </div>
                        <div>
                          <div className="text-sm font-medium">{guide.accountLabel}</div>
                          <div className="text-xs text-muted-foreground">
                            Autopilot generates the deployment package and verification flow automatically.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mode selection */}
                  <div>
                    <label className="block text-sm font-medium mb-1">Mode</label>
                    <select
                      className="input w-full transition-all duration-300"
                      value={form.mode}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          mode: e.target.value,
                        })
                      }
                    >
                      {MODE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Guide steps (collapsible) */}
                  <AnimatePresence initial={false}>
                    {showGuide && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="rounded-2xl border border-border bg-muted/10 p-5 space-y-3">
                          <h3 className="text-sm font-semibold">Setup steps</h3>
                          <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
                            {guide.steps.map((step, idx) => (
                              <li key={idx}>{step}</li>
                            ))}
                          </ol>
                          <p className="text-xs text-muted-foreground italic">{guide.tip}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Readiness progress */}
                  <div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Readiness</span>
                      <span className="font-medium">{readiness.percent}%</span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted">
                      <motion.div
                        className="h-full rounded-full bg-primary"
                        initial={false}
                        animate={{ width: `${readiness.percent}%` }}
                        transition={{ duration: 0.25 }}
                      />
                    </div>
                    <AnimatePresence mode="wait">
                      {submitAttempted && !readiness.complete && (
                        <motion.p
                          key="submit-warning"
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          className="mt-2 text-xs text-red-500"
                        >
                          Please complete the required fields before connecting.
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-border">
                    <button type="button" onClick={closeModal} className="btn-secondary">
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting || !readiness.complete}
                      className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Creating…
                        </>
                      ) : (
                        "Create Connection"
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// --------------------------------------------
// Sub‑components
// --------------------------------------------
function StatCard({ label, value, color = "default", icon }) {
  const colorClasses = {
    default: "text-foreground",
    emerald: "text-emerald-500",
    amber: "text-amber-500",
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

function AccountCard({ account, onVerify, onDisable, verifyingId, onOpenDeployment, onRetryDiscovery, canManage }) {
  const deploymentUrl = account.cloudformation_url || account?.deployment?.launch_url || "";
  const externalId = account.external_id || account?.deployment?.external_id || "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[1.75rem] border border-border bg-background p-5 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3 min-w-0 flex-1">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{providerIcon(account.provider_code)}</span>
            <div>
              <h3 className="font-semibold text-base sm:text-lg">{account.provider}</h3>
              <p className="text-xs text-muted-foreground">{account.provider_code?.toUpperCase()}</p>
            </div>
          </div>
          <div className="font-mono text-sm text-muted-foreground break-all">{account.account_identifier}</div>
          <div className="flex flex-wrap items-center gap-2">
            <StatusChip status={account.status} />
            <DeploymentBadge status={account.deployment_status} />
            <DiscoveryBadge status={account.discovery_status || account.deployment_status} />
            <ModeBadge mode={account.access_mode || account.mode} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="rounded-2xl border border-border bg-muted/10 p-3">
              <div className="text-xs text-muted-foreground mb-1">Connection</div>
              <p className="text-sm leading-6 text-foreground">
                {account.provider_code === "aws" && "CloudFormation stack generated automatically."}
                {account.provider_code === "azure" && "Azure Lighthouse deployment generated automatically."}
                {account.provider_code === "gcp" && "Infrastructure Manager deployment generated automatically."}
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-muted/10 p-3">
              <div className="text-xs text-muted-foreground mb-1">Lifecycle</div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created</span>
                  <span>{formatDate(account.created_at)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Last verified</span>
                  <span>{formatDate(account.last_verified_at)}</span>
                </div>
              </div>
            </div>
          </div>
          {account.provider_code === "aws" && externalId && (
            <div className="rounded-2xl border border-border bg-muted/10 p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">External ID</span>
                <button
                  onClick={() => copyText(externalId)}
                  className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                >
                  <Copy size={14} /> Copy
                </button>
              </div>
              <code className="text-xs break-all">{externalId}</code>
            </div>
          )}
          {account.discovery_error && (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-700">
              <span className="font-medium">Discovery needs attention:</span> {account.discovery_error}
            </div>
          )}
        </div>

        <div className="shrink-0 flex flex-col items-stretch sm:items-end gap-2">
          {deploymentUrl && (
            <button
              onClick={() => onOpenDeployment(deploymentUrl, account)}
              disabled={!canManage}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-background px-4 py-2.5 text-sm font-medium hover:bg-muted/10 transition"
            >
              <ExternalLink size={16} />
              Open deployment
            </button>
          )}
          <button
            onClick={() => onVerify(account)}
            disabled={verifyingId === account.id || !canManage}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-primary/20 bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary hover:bg-primary/20 transition disabled:opacity-50"
          >
            {verifyingId === account.id ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <CheckCircle2 size={16} />
            )}
            {account.status === "connected" ? "Re-verify" : "Verify"}
          </button>
          {(["failed", "discovery_failed"].includes(String(account.discovery_status || "").toLowerCase()) || String(account.deployment_status || "").toLowerCase() === "discovery_pending") && (
            <button
              onClick={() => onRetryDiscovery(account)}
              disabled={verifyingId === account.id || !canManage}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-blue-500/20 bg-blue-500/10 px-4 py-2.5 text-sm font-medium text-blue-600 hover:bg-blue-500/20 transition disabled:opacity-50"
            >
              {verifyingId === account.id ? <Loader2 size={16} className="animate-spin" /> : <RefreshCcw size={16} />}
              Retry discovery
            </button>
          )}
          <button
            onClick={() => onDisable(account.id)}
            disabled={!canManage}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-500 hover:bg-red-500/20 transition"
          >
            <Trash2 size={16} />
            Disable
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function DeploymentPreview({ deployment, onVerify, verifyingId, onOpenDeployment, onCopy, canManage }) {
  const providerCode = (deployment.provider_code || "").toLowerCase();
  const guide = providerMeta(providerCode);
  const deploymentUrl =
    deployment.launch_url ||
    deployment.cloudformation_url ||
    deployment?.deployment?.launch_url ||
    "";
  const externalId = deployment.external_id || deployment?.deployment?.external_id || "";
  const stackName =
    deployment.stack_name ||
    deployment.cloudformation_stack_name ||
    deployment?.deployment?.stack_name ||
    "";
  const templateUrl = deployment.template_url || deployment?.deployment?.template_url || "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-border bg-gradient-to-br from-primary/10 via-background to-background p-5 shadow-sm"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <CheckCircle2 size={14} /> Deployment package generated
          </div>
          <h2 className="text-xl font-semibold">{guide.title}</h2>
          <p className="text-sm text-muted-foreground leading-6">{guide.tip}</p>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground mb-1">{guide.accountLabel}</div>
              <div className="font-mono text-sm break-all">{deployment.account_identifier || "—"}</div>
            </div>
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground mb-1">Stack Name</div>
              <div className="font-mono text-sm break-all">{stackName || "—"}</div>
            </div>
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="text-xs text-muted-foreground">External ID</div>
                {providerCode === "aws" && externalId && (
                  <button
                    onClick={() => onCopy(externalId)}
                    className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    <Copy size={14} /> Copy
                  </button>
                )}
              </div>
              <div className="font-mono text-sm break-all">{externalId || "—"}</div>
            </div>
          </div>

          {providerCode === "aws" && externalId && (
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="flex items-center gap-2 text-sm font-medium mb-3">
                <Shield size={16} /> Trust policy condition
              </div>
              <pre className="overflow-auto rounded-2xl bg-slate-950 text-slate-100 p-4 text-xs leading-6">
                {`{
  "Condition": {
    "StringEquals": {
      "sts:ExternalId": "${externalId}"
    }
  }
}`}
              </pre>
            </div>
          )}
          {templateUrl && (
            <div className="rounded-2xl border border-border bg-card p-4">
              <div className="text-xs text-muted-foreground mb-1">Template URL</div>
              <div className="font-mono text-xs break-all">{templateUrl}</div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 lg:min-w-[220px]">
          <button
            onClick={() => onOpenDeployment(deploymentUrl, deployment)}
            className="btn-primary inline-flex items-center justify-center gap-2"
            disabled={!deploymentUrl || !canManage}
          >
            <ExternalLink size={16} />
            Open deployment
          </button>
          <button
            onClick={() => onVerify(deployment)}
            disabled={verifyingId === deployment.id || !canManage}
            className="btn-secondary inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {verifyingId === deployment.id ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <CheckCircle2 size={16} />
            )}
            Verify connection
          </button>
          <div className="rounded-2xl border border-border bg-card p-4">
            <div className="text-xs text-muted-foreground mb-1">Deployment status</div>
            <DeploymentBadge status={deployment.deployment_status || deployment.status} />
          </div>
          {deployment.notes && (
            <div className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground leading-6">
              {deployment.notes}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// --------------------------------------------
// Helpers (icons)
// --------------------------------------------
function providerIcon(code) {
  switch ((code || "").toLowerCase()) {
    case "aws":
      return <span className="text-2xl">☁️</span>; // or use a proper icon
    case "azure":
      return <span className="text-2xl">🔷</span>;
    case "gcp":
      return <span className="text-2xl">🔵</span>;
    default:
      return <Cloud size={24} />;
  }
}
