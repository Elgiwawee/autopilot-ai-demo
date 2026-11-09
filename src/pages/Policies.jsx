import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { AlertTriangle, CheckCircle2, Clock, Loader2, RefreshCcw, Shield } from "lucide-react";
import { getPolicy, updatePolicy } from "../api/policies.api";
import PolicyNumberInput from "../components/policies/PolicyNumberInput";
import PolicySlider from "../components/policies/PolicySlider";
import PolicySwitch from "../components/policies/PolicySwitch";
import { useOrg } from "../context/OrgContext";
import { canManageOrganization } from "../lib/permissions";

const DEFAULT_PROTECTED_TAGS = ["autopilot:protected=true", "autopilot_protected=true", "protected=true"];
const DEFAULT_PROTECTED_ENVIRONMENTS = ["prod", "production"];

function valueOr(policy, key, fallback) { return policy[key] ?? fallback; }

function SectionCard({ title, subtitle, children }) {
  return <section className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-sm"><div className="border-b border-border bg-muted/20 px-5 py-5 sm:px-6"><h2 className="text-lg font-semibold tracking-tight sm:text-xl">{title}</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">{subtitle}</p></div><div className="p-5 sm:p-6">{children}</div></section>;
}

function LoadingState() { return <div className="flex min-h-[50vh] items-center justify-center"><div className="flex items-center gap-3 rounded-[2rem] border border-border bg-card px-6 py-5 shadow-sm"><Loader2 className="h-5 w-5 animate-spin text-primary" /><div><div className="font-medium">Loading policies</div><div className="text-sm text-muted-foreground">Fetching policy settings…</div></div></div></div>; }

function ErrorState({ onRetry }) { return <div className="flex min-h-[50vh] items-center justify-center px-4"><div className="w-full max-w-xl rounded-[2rem] border border-red-500/20 bg-red-500/10 p-6 shadow-sm"><div className="flex items-start gap-4"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-500/10 text-red-600"><AlertTriangle className="h-6 w-6" /></div><div><h2 className="text-xl font-semibold">Policies could not be loaded</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Please refresh and try again.</p><button onClick={onRetry} className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20"><RefreshCcw className="h-4 w-4" />Try again</button></div></div></div></div>; }

function SaveStatus({ saving, lastSaved }) {
  if (saving) return <span className="inline-flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Saving…</span>;
  if (lastSaved) return <span className="inline-flex items-center gap-2 text-sm text-emerald-600"><CheckCircle2 className="h-4 w-4" />Saved {new Date(lastSaved).toLocaleTimeString()}</span>;
  return <span className="inline-flex items-center gap-2 text-sm text-muted-foreground"><Clock className="h-4 w-4" />All changes saved</span>;
}

function SelectInput({ label, description, value, options, onChange }) { return <div className="space-y-2"><div><h3 className="font-medium">{label}</h3><p className="text-sm text-muted-foreground">{description}</p></div><select value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-xl border border-border bg-transparent px-3 py-2 outline-none sm:w-64">{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></div>; }
function TextInput({ label, description, value, placeholder, type = "text", onChange }) { return <div className="space-y-2"><div><h3 className="font-medium">{label}</h3><p className="text-sm text-muted-foreground">{description}</p></div><input type={type} value={value ?? ""} placeholder={placeholder} onChange={(event) => onChange(type === "time" ? event.target.value || null : event.target.value)} className="w-full rounded-xl border border-border bg-transparent px-3 py-2 outline-none sm:w-80" /></div>; }
function TextListInput({ label, description, value, placeholder, onChange }) { return <TextInput label={label} description={description} value={Array.isArray(value) ? value.join(", ") : ""} placeholder={placeholder} onChange={(next) => onChange(next.split(",").map((item) => item.trim()).filter(Boolean))} />; }

function GuardrailSection({ canManage, children }) { return <fieldset disabled={!canManage} className={canManage ? "" : "opacity-70"}>{children}</fieldset>; }

export default function Policies() {
  const { organization } = useOrg();
  const [policy, setPolicy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const canManage = canManageOrganization(organization);

  const load = useCallback(async () => { setLoading(true); setError(false); try { setPolicy(await getPolicy()); setLastSaved(new Date()); } catch (loadError) { console.error(loadError); setError(true); } finally { setLoading(false); } }, []);
  useEffect(() => { load(); }, [load]);
  async function change(key, value) {
    if (!canManage) { toast.error("Viewers can inspect policies but cannot update them."); return; }
    setPolicy((current) => ({ ...current, [key]: value }));
    setSaving(true);
    try { const updated = await updatePolicy({ [key]: value }); setPolicy(updated); setLastSaved(new Date()); toast.success("Policy updated"); }
    catch (saveError) { console.error(saveError); toast.error("Failed to update policy"); await load(); }
    finally { setSaving(false); }
  }
  if (loading) return <LoadingState />;
  if (error || !policy) return <ErrorState onRetry={load} />;
  const toggleRows = [
    ["allow_stop", "Stop Compute Resources", "Allow stopping EC2 instances or Virtual Machines."],
    ["allow_restart", "Start or Restart Resources", "Allow starting or rebooting compute resources."],
    ["allow_resize", "Resize Resources", "Allow CPU, memory, or instance resizing."],
    ["allow_scale", "Scale Capacity", "Allow changing desired capacity or workload replicas."],
    ["allow_storage_change", "Storage Changes", "Allow storage optimization and unattached storage cleanup."],
    ["allow_database_change", "Database Changes", "Allow database stop or size changes where supported."],
    ["allow_public_ip_release", "Public IP Release", "Allow release of unused public or static IP addresses."],
    ["allow_kubernetes_rightsize", "Kubernetes Rightsizing", "Allow request and limit changes on controller-managed workloads."],
    ["allow_kubernetes_scale", "Kubernetes Scaling", "Allow replica changes on supported controllers."],
    ["allow_serverless_change", "Serverless Changes", "Allow supported Lambda memory configuration changes."],
    ["allow_delete", "Delete Resources", "Allow deletion of idle resources."],
  ];
  return <div className="space-y-8 pb-6">
    <section className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-sm"><div className="bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.10),transparent_40%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0))] px-5 py-6 sm:px-6 sm:py-7"><div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"><div className="max-w-3xl space-y-3"><div className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm"><Shield className="h-3.5 w-3.5 text-primary" />Governance &amp; controls</div><h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Autopilot Policies</h1><p className="max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">Define safe, explainable boundaries for cloud optimization—from account mode to protected resources and maintenance windows.</p></div><SaveStatus saving={saving} lastSaved={lastSaved} /></div></div></section>
    {!canManage ? <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-700">Viewer access is read-only. Owners and admins can change policy controls.</div> : null}
    <GuardrailSection canManage={canManage}><SectionCard title="Execution Mode" subtitle="Choose how Autopilot behaves when recommendations are generated."><SelectInput label="Default Account Mode" description="Fallback for accounts without an account-specific setting." value={valueOr(policy, "default_mode", "RECOMMEND")} onChange={(value) => change("default_mode", value)} options={[{ value: "OFF", label: "Off" }, { value: "RECOMMEND", label: "Recommend" }, { value: "MANUAL_APPLY", label: "Manual Apply" }, { value: "AUTO_SAFE", label: "Auto Safe" }, { value: "AUTO_AGGRESSIVE", label: "Auto Aggressive" }]} /><PolicySwitch label="Require Approval" description="Every optimization must be approved before execution." checked={Boolean(policy.require_approval)} onChange={(value) => change("require_approval", value)} /><PolicySwitch label="Kill Switch" description="Immediately stop all automated actions." checked={Boolean(policy.enable_kill_switch)} onChange={(value) => change("enable_kill_switch", value)} /></SectionCard></GuardrailSection>
    <GuardrailSection canManage={canManage}><SectionCard title="Financial Guardrails" subtitle="Prevent Autopilot from making excessive cost changes."><PolicySlider label="Maximum Monthly Savings" description="Maximum percentage of cloud spend Autopilot may optimize." value={valueOr(policy, "max_monthly_savings_pct", 30)} min={1} max={100} suffix="%" onChange={(value) => change("max_monthly_savings_pct", value)} /><PolicySlider label="Maximum Single Action Impact" description="Maximum percentage of monthly spend one action may represent." value={valueOr(policy, "max_single_action_savings_pct", 5)} min={0} max={100} suffix="%" onChange={(value) => change("max_single_action_savings_pct", value)} /><PolicySlider label="Maximum Monthly Cost Increase" description="Maximum known monthly cost increase allowed during execution." value={valueOr(policy, "max_monthly_cost_change_pct", 0)} min={0} max={100} suffix="%" onChange={(value) => change("max_monthly_cost_change_pct", value)} /><PolicySlider label="Maximum Change Percentage" description="Maximum measured before/after resource change allowed." value={valueOr(policy, "maximum_change_pct", 50)} min={0} max={100} suffix="%" onChange={(value) => change("maximum_change_pct", value)} /></SectionCard></GuardrailSection>
    <GuardrailSection canManage={canManage}><SectionCard title="Execution Limits" subtitle="Limit the number and velocity of changes."><PolicyNumberInput label="Maximum Resources Per Day" description="Limits execution blast radius." value={valueOr(policy, "max_resources_per_day", 5)} min={1} onChange={(value) => change("max_resources_per_day", value)} /><PolicyNumberInput label="Maximum Actions Per Hour" description="Limits execution velocity inside the organization." value={valueOr(policy, "max_actions_per_hour", 10)} min={1} onChange={(value) => change("max_actions_per_hour", value)} /><PolicyNumberInput label="Maximum Concurrent Executions" description="Maximum optimization tasks running at the same time." value={valueOr(policy, "max_concurrent_actions", 1)} min={1} onChange={(value) => change("max_concurrent_actions", value)} /></SectionCard></GuardrailSection>
    <GuardrailSection canManage={canManage}><SectionCard title="Allowed Actions" subtitle="Choose which infrastructure actions Autopilot is allowed to perform.">{toggleRows.map(([key, label, description]) => <PolicySwitch key={key} label={label} description={description} checked={Boolean(valueOr(policy, key, false))} onChange={(value) => change(key, value)} />)}</SectionCard></GuardrailSection>
    <GuardrailSection canManage={canManage}><SectionCard title="Advanced Safety" subtitle="Additional confidence, risk, and observation controls."><PolicySlider label="Minimum Confidence" description="Block execution below this AI confidence score." value={valueOr(policy, "minimum_confidence_score", 0.8)} min={0} max={1} step={0.05} onChange={(value) => change("minimum_confidence_score", value)} /><PolicySlider label="Maximum Risk" description="Block execution above this risk score." value={valueOr(policy, "maximum_risk_score", 0.25)} min={0} max={1} step={0.05} onChange={(value) => change("maximum_risk_score", value)} /><PolicyNumberInput label="Minimum Resource Age" description="Require resources to exist before they can be changed." value={valueOr(policy, "minimum_resource_age_hours", 24)} min={0} suffix="hr" onChange={(value) => change("minimum_resource_age_hours", value)} /><PolicyNumberInput label="Minimum Observation Period" description="Require enough observed data before execution." value={valueOr(policy, "minimum_observation_hours", 24)} min={0} suffix="hr" onChange={(value) => change("minimum_observation_hours", value)} /><PolicyNumberInput label="Approval Timeout" description="Pending approvals expire automatically." value={valueOr(policy, "approval_timeout_minutes", 1440)} min={1} suffix="min" onChange={(value) => change("approval_timeout_minutes", value)} /></SectionCard></GuardrailSection>
    <GuardrailSection canManage={canManage}><SectionCard title="Scheduling" subtitle="Restrict execution to local business hours or maintenance windows."><PolicySwitch label="Business Hours Only" description="Allow execution only Monday through Friday, 09:00 to 17:00 in the policy timezone." checked={Boolean(valueOr(policy, "business_hours_only", false))} onChange={(value) => change("business_hours_only", value)} /><TextInput label="Timezone" description="IANA timezone used for policy scheduling." value={valueOr(policy, "timezone", "UTC")} placeholder="UTC" onChange={(value) => change("timezone", value)} /><TextInput label="Maintenance Window Start" description="Optional local start time for execution." value={policy.maintenance_window_start ? String(policy.maintenance_window_start).slice(0, 5) : ""} type="time" onChange={(value) => change("maintenance_window_start", value)} /><TextInput label="Maintenance Window End" description="Optional local end time for execution." value={policy.maintenance_window_end ? String(policy.maintenance_window_end).slice(0, 5) : ""} type="time" onChange={(value) => change("maintenance_window_end", value)} /></SectionCard></GuardrailSection>
    <GuardrailSection canManage={canManage}><SectionCard title="Protected Resources" subtitle="Block execution against matching tags or environments."><TextListInput label="Protected Tags" description="Comma-separated tag keys or key=value rules." value={valueOr(policy, "protected_tags", DEFAULT_PROTECTED_TAGS)} placeholder="autopilot:protected, Environment=prod" onChange={(value) => change("protected_tags", value)} /><TextListInput label="Protected Environments" description="Comma-separated environment names." value={valueOr(policy, "protected_environments", DEFAULT_PROTECTED_ENVIRONMENTS)} placeholder="prod, production, regulated" onChange={(value) => change("protected_environments", value)} /></SectionCard></GuardrailSection>
  </div>;
}
