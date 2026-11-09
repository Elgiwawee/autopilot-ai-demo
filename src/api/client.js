// src/api/client.js
//
// DEMO / INVESTOR-VIDEO BUILD
// -----------------------------------------------------------------------
// This file replaces the real Autopilot AI backend with an in-memory mock
// so the full product UI can be demoed offline, with no live infra costs.
// Every page still calls the exact same api/*.js functions it always has
// (fetchOverview, getGPUInventory, getOptimizer, etc.) — only this file,
// the thing those functions actually talk to, has changed. Swap this file
// back out for the real axios client to reconnect to production.
// -----------------------------------------------------------------------

const LATENCY = 420;

function wait(ms = LATENCY) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function ok(data) {
  return wait().then(() => ({ data }));
}

function okBlob(text, type = "text/csv") {
  return wait().then(() => ({ data: new Blob([text], { type }) }));
}

function isoMinutesAgo(mins) {
  return new Date(Date.now() - mins * 60 * 1000).toISOString();
}

function isoDaysAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

/* ============================================================
   IN-MEMORY DEMO STATE
   ============================================================ */

const state = {
  user: {
    email: "jordan@nimbusanalytics.io",
    organizations: [
      { id: "org_1", name: "Nimbus Analytics", region: "us-east-1", role: "OWNER" },
      { id: "org_2", name: "Vertex Robotics", region: "us-central1", role: "ADMIN" },
      { id: "org_3", name: "Halcyon Biotech", region: "eu-west-1", role: "VIEWER" },
    ],
  },

  overview: {
    kpis: {
      monthly_savings: "18,420",
      lifetime_savings: "146,900",
      gpu_count: 86,
      active_optimizations: 24,
    },
    autopilot: {
      autopilot_enabled: true,
      active_accounts: 2,
    },
    cost_trend: [
      { date: "Mar 1", cost: 61200 },
      { date: "Apr 1", cost: 58650 },
      { date: "May 1", cost: 55120 },
      { date: "Jun 1", cost: 51780 },
      { date: "Jul 1", cost: 48930 },
      { date: "Aug 1", cost: 46310 },
    ],
    recent_actions: [
      { action: "Rightsized A100 cluster", resource_id: "ml-training-04" },
      { action: "Terminated 12 orphaned volumes", resource_id: "vol-batch-cleanup" },
      { action: "Scheduled shutdown window", resource_id: "staging-gke-cluster" },
      { action: "Downgraded RDS instance", resource_id: "db.r6g.2xlarge" },
    ],
  },

  gpus: {
    summary: { total: 86, active: 61, idle: 9, monthly_cost: 62480 },
    list: [
      { id: "gpu_1", name: "ml-training-04", provider: "GCP", region: "us-central1", model: "A100 80GB", memory_gb: 80, utilization: 11, status: "running", attached_to: "training-job-882", cost_per_hour: 18.4, monthly_cost: 6340 },
      { id: "gpu_2", name: "inference-prod-01", provider: "AWS", region: "us-east-1", model: "H100", memory_gb: 80, utilization: 78, status: "running", attached_to: "inference-svc", cost_per_hour: 26.9, monthly_cost: 9260 },
      { id: "gpu_3", name: "inference-prod-02", provider: "AWS", region: "us-east-1", model: "H100", memory_gb: 80, utilization: 74, status: "running", attached_to: "inference-svc", cost_per_hour: 26.9, monthly_cost: 9260 },
      { id: "gpu_4", name: "research-sandbox", provider: "GCP", region: "us-central1", model: "L4", memory_gb: 24, utilization: 6, status: "stopped", attached_to: null, cost_per_hour: 4.2, monthly_cost: 1450 },
      { id: "gpu_5", name: "vision-batch-02", provider: "Azure", region: "eastus", model: "A100 40GB", memory_gb: 40, utilization: 61, status: "running", attached_to: "vision-pipeline", cost_per_hour: 7.8, monthly_cost: 2690 },
      { id: "gpu_6", name: "nlp-finetune-01", provider: "AWS", region: "us-east-1", model: "A100 40GB", memory_gb: 40, utilization: 44, status: "running", attached_to: "finetune-job-11", cost_per_hour: 7.8, monthly_cost: 2690 },
    ],
  },

  infra: {
    overview: { accounts: 3, regions: 3, resources: 368, monthly_cost: 69750 },
    accounts: [
      { id: "acc_1", name: "Production", provider: "AWS", status: "connected" },
      { id: "acc_2", name: "ML Training Cluster", provider: "GCP", status: "connected" },
      { id: "acc_3", name: "Data Platform", provider: "Azure", status: "connected" },
    ],
    regions: [{ id: "r1", name: "us-east-1" }, { id: "r2", name: "us-central1" }, { id: "r3", name: "eastus" }, { id: "r4", name: "us-west-2" }],
    resources: [
      { id: "res_1", name: "prod-api-cluster", type: "EKS Cluster", region: "us-east-1", monthly_cost: 4820 },
      { id: "res_2", name: "ml-training-04", type: "Compute Instance", region: "us-central1", monthly_cost: 6340 },
      { id: "res_3", name: "primary-postgres", type: "RDS Database", region: "us-east-1", monthly_cost: 2110 },
      { id: "res_4", name: "logs-archive", type: "Object Storage", region: "us-east-1", monthly_cost: 640 },
      { id: "res_5", name: "data-platform-lake", type: "Data Lake", region: "eastus", monthly_cost: 3180 },
      { id: "res_6", name: "staging-gke-cluster", type: "GKE Cluster", region: "us-central1", monthly_cost: 1920 },
    ],
  },

  optimizations: [
    { id: "opt_1", title: "Rightsize idle A100 cluster", description: "GPU utilization has averaged 11% over 14 days. Downsizing preserves training throughput while removing idle capacity.", resource: "ml-training-04", cloud: "gcp", savings: 2140, confidence: 0.96, risk_score: 0.12, status: "committed", action: "APPLY", access_mode: "AUTO_SAFE", execution_available: false, current_state: { accelerator_count: 8, instance_type: "a2-highgpu-8g" }, proposed_state: { accelerator_count: 2, instance_type: "a2-highgpu-2g" } },
    { id: "opt_2", title: "Terminate orphaned EBS volumes", description: "Unattached volumes with no I/O for 30+ days and no snapshot dependency detected.", resource: "vol-batch-cleanup", cloud: "aws", savings: 340, confidence: 0.99, risk_score: 0.05, status: "planned", action: "DELETE", access_mode: "MANUAL_APPLY", execution_available: true, approval_required: true, capability: { destructive: true }, current_state: { volume_count: 12, volume_type: "gp3", attachment_state: "unattached" }, proposed_state: { volume_count: 0, action: "release" } },
    { id: "opt_3", title: "Shift dev workloads to Spot instances", description: "Non-production workloads are tolerant of interruption and eligible for a lower-cost purchase option.", resource: "dev-worker-pool", cloud: "aws", savings: 1860, confidence: 0.88, risk_score: 0.18, status: "planned", action: "APPLY", access_mode: "MANUAL_APPLY", execution_available: true, current_state: { instance_type: "m6i.2xlarge", purchase_option: "on-demand" }, proposed_state: { instance_type: "m6i.2xlarge", purchase_option: "spot" } },
    { id: "opt_4", title: "Downgrade over-provisioned RDS instance", description: "db.r6g.2xlarge has sustained 9% CPU and 14% memory usage for 21 days.", resource: "primary-postgres", cloud: "aws", savings: 610, confidence: 0.91, risk_score: 0.22, status: "committed", action: "APPLY", access_mode: "AUTO_SAFE", execution_available: false, current_state: { instance_type: "db.r6g.2xlarge" }, proposed_state: { instance_type: "db.r6g.xlarge" } },
    { id: "opt_5", title: "Consolidate underutilized H100 nodes", description: "Three nodes can be merged into two without breaching inference latency objectives.", resource: "inference-prod-02", cloud: "gcp", savings: 4920, confidence: 0.93, risk_score: 0.29, status: "queued", action: "APPLY", access_mode: "AUTO_SAFE", execution_available: false, execution_block_reason: "EXECUTION_IN_PROGRESS", current_state: { replicas: 3, instance_type: "a3-highgpu-8g" }, proposed_state: { replicas: 2, instance_type: "a3-highgpu-8g" } },
    { id: "opt_6", title: "Schedule non-prod cluster shutdown", description: "Staging traffic is consistently zero outside business hours across the last 30 days.", resource: "staging-gke-cluster", cloud: "gcp", savings: 980, confidence: 0.97, risk_score: 0.08, status: "planned", action: "APPLY", access_mode: "AUTO_SAFE", execution_available: true, current_state: { replicas: 6, schedule: "always-on" }, proposed_state: { replicas: 0, schedule: "nights-weekends" } },
    { id: "opt_7", title: "Compress cold storage tier", description: "Logs older than 60 days are rarely accessed and are eligible for lower-cost storage.", resource: "logs-archive", cloud: "aws", savings: 94, confidence: 0.99, risk_score: 0.06, status: "skipped_policy", action: "RECOMMEND", canonical_action: "RECOMMEND", access_mode: "RECOMMEND", execution_available: false, execution_block_reason: "RECOMMENDATION_ONLY", current_state: { volume_type: "S3 Standard" }, proposed_state: { volume_type: "S3 Glacier Instant Retrieval" } },
  ],

  governanceLogs: [
    { id: "gov_1", timestamp: isoMinutesAgo(2), actor: "Autopilot", action: "Rightsized ml-training-04 (A100 x8 → x2)", resource: "ml-training-04", status: "SUCCESS" },
    { id: "gov_2", timestamp: isoMinutesAgo(41), actor: "Autopilot", action: "Terminated 12 orphaned EBS volumes", resource: "vol-batch-cleanup", status: "SUCCESS" },
    { id: "gov_3", timestamp: isoMinutesAgo(60), actor: "sarah@nimbusanalytics.io", action: "Approved: Consolidate H100 nodes", resource: "inference-prod-02", status: "SUCCESS" },
    { id: "gov_4", timestamp: isoMinutesAgo(180), actor: "Autopilot", action: "Scheduled staging cluster shutdown window", resource: "staging-gke-cluster", status: "SUCCESS" },
    { id: "gov_5", timestamp: isoMinutesAgo(300), actor: "Autopilot", action: "Downgraded RDS db.r6g.2xlarge → db.r6g.xlarge", resource: "primary-postgres", status: "SUCCESS" },
    { id: "gov_6", timestamp: isoDaysAgo(1), actor: "Autopilot", action: "Flagged research-sandbox for idle GPU usage", resource: "research-sandbox", status: "SUCCESS" },
    { id: "gov_7", timestamp: isoDaysAgo(2), actor: "marcus@nimbusanalytics.io", action: "Updated policy: max_monthly_savings_pct", resource: "org-policy", status: "SUCCESS" },
    { id: "gov_8", timestamp: isoDaysAgo(3), actor: "Autopilot", action: "Attempted resize on protected production tag", resource: "prod-api-cluster", status: "FAILED" },
  ],

  auditLogs: [
    { actor: "Autopilot", action: "Rightsized GPU cluster", resource_id: "ml-training-04", status: "SUCCESS", timestamp: isoMinutesAgo(2) },
    { actor: "Autopilot", action: "Terminated orphaned volumes", resource_id: "vol-batch-cleanup", status: "SUCCESS", timestamp: isoMinutesAgo(41) },
    { actor: "sarah@nimbusanalytics.io", action: "Approved optimization", resource_id: "inference-prod-02", status: "SUCCESS", timestamp: isoMinutesAgo(60) },
    { actor: "Autopilot", action: "Scheduled shutdown window", resource_id: "staging-gke-cluster", status: "SUCCESS", timestamp: isoMinutesAgo(180) },
    { actor: "Autopilot", action: "Downgraded database instance", resource_id: "primary-postgres", status: "SUCCESS", timestamp: isoMinutesAgo(300) },
    { actor: "Autopilot", action: "Flagged idle GPU", resource_id: "research-sandbox", status: "SUCCESS", timestamp: isoDaysAgo(1) },
    { actor: "marcus@nimbusanalytics.io", action: "Updated policy guardrail", resource_id: "org-policy", status: "SUCCESS", timestamp: isoDaysAgo(2) },
    { actor: "Autopilot", action: "Blocked resize on protected tag", resource_id: "prod-api-cluster", status: "FAILED", timestamp: isoDaysAgo(3) },
  ],

  savings: {
    lifetime: { total_saved: "146,900", actions_taken: 132 },
    current_month: { savings: "18,420" },
    potential_monthly_savings: "9,860",
    trend: [
      { date: "Mar", cost: 6400 },
      { date: "Apr", cost: 8900 },
      { date: "May", cost: 11200 },
      { date: "Jun", cost: 14100 },
      { date: "Jul", cost: 16800 },
      { date: "Aug", cost: 18420 },
    ],
    recommendations: [
      { id: "rec_1", title: "Shift dev workloads to Spot instances", description: "Non-production workload tolerant of interruption; ~68% discount vs on-demand.", cloud: "AWS", resource: "dev-worker-pool", confidence: "88%", savings: 1860, status: "Pending" },
      { id: "rec_2", title: "Consolidate underutilized H100 nodes", description: "3 nodes can merge into 2 without breaching latency SLOs.", cloud: "GCP", resource: "inference-prod-02", confidence: "93%", savings: 4920, status: "Pending" },
      { id: "rec_3", title: "Compress cold storage tier for log archive", description: "Logs older than 60 days are rarely accessed.", cloud: "AWS", resource: "logs-archive", confidence: "99%", savings: 94, status: "Pending" },
    ],
  },

  autopilotStatus: {
    autopilot_enabled: true,
    effective_status: "ENABLED",
    accounts: [
      { cloud_account_id: "AWS · Production", mode: "AUTO_SAFE" },
      { cloud_account_id: "GCP · ML Training Cluster", mode: "AUTO_AGGRESSIVE" },
      { cloud_account_id: "Azure · Data Platform", mode: "RECOMMEND" },
    ],
  },

  globalSafety: {
    autopilot_enabled: true,
    last_updated: isoMinutesAgo(300),
  },

  policy: {
    default_mode: "AUTO_SAFE",
    require_approval: false,
    enable_kill_switch: false,
    max_monthly_savings_pct: 35,
    max_single_action_savings_pct: 8,
    max_monthly_cost_change_pct: 5,
    maximum_change_pct: 40,
    max_resources_per_day: 25,
    max_actions_per_hour: 8,
    allow_stop: true,
    allow_restart: false,
    allow_resize: true,
    allow_scale: true,
    allow_storage_change: true,
    allow_database_change: false,
    allow_public_ip_release: true,
    allow_kubernetes_rightsize: true,
    allow_kubernetes_scale: true,
    allow_serverless_change: false,
    allow_delete: false,
    max_concurrent_actions: 5,
    minimum_confidence_score: 0.8,
    maximum_risk_score: 0.3,
    minimum_resource_age_hours: 24,
    minimum_observation_hours: 24,
    approval_timeout_minutes: 1440,
    business_hours_only: false,
    timezone: "America/New_York",
    maintenance_window_start: "01:00",
    maintenance_window_end: "05:00",
    protected_tags: ["autopilot:protected=true", "Environment=production"],
    protected_environments: ["prod", "production"],
  },

  cloudAccounts: [
    {
      id: "ca_1",
      provider: "Amazon Web Services",
      provider_code: "aws",
      account_identifier: "412934871220",
      status: "connected",
      deployment_status: "connected",
      discovery_status: "completed",
      access_mode: "AUTO_SAFE",
      created_at: isoDaysAgo(74),
      last_verified_at: isoMinutesAgo(300),
      external_id: "ap-ext-8834f1",
      cloudformation_url: "",
    },
    {
      id: "ca_2",
      provider: "Google Cloud Platform",
      provider_code: "gcp",
      account_identifier: "nimbus-ml-training-8841",
      status: "connected",
      deployment_status: "connected",
      discovery_status: "completed",
      access_mode: "AUTO_AGGRESSIVE",
      created_at: isoDaysAgo(61),
      last_verified_at: isoMinutesAgo(120),
      external_id: "",
      cloudformation_url: "",
    },
    {
      id: "ca_3",
      provider: "Microsoft Azure",
      provider_code: "azure",
      account_identifier: "2f8f1b7d-51ac-4b7a-9f8a-33ac0f1e9b41",
      status: "connected",
      deployment_status: "connected",
      discovery_status: "failed",
      discovery_error: "Usage export is not enabled for this subscription.",
      access_mode: "RECOMMEND",
      created_at: isoDaysAgo(38),
      last_verified_at: isoMinutesAgo(240),
      external_id: "",
      cloudformation_url: "",
    },
  ],

  team: {
    members: [
      { email: "jordan@nimbusanalytics.io", role: "OWNER", joined_at: isoDaysAgo(180) },
      { email: "sarah@nimbusanalytics.io", role: "ADMIN", joined_at: isoDaysAgo(120) },
      { email: "marcus@nimbusanalytics.io", role: "ADMIN", joined_at: isoDaysAgo(95) },
      { email: "priya@nimbusanalytics.io", role: "VIEWER", joined_at: isoDaysAgo(30) },
    ],
    invites: [
      { email: "devon@nimbusanalytics.io", role: "VIEWER", status: "pending", created_at: isoDaysAgo(3), expires_at: isoDaysAgo(-4) },
    ],
  },

  billing: {
    summary: { current_month: "6,240", last_month: "6,980", average: "6,510", forecast: "6,050" },
    invoices: [
      { id: "inv_1", number: "INV-2026-0008", month: "August 2026", amount: "6,240", status: "pending" },
      { id: "inv_2", number: "INV-2026-0007", month: "July 2026", amount: "6,980", status: "paid" },
      { id: "inv_3", number: "INV-2026-0006", month: "June 2026", amount: "7,410", status: "paid" },
      { id: "inv_4", number: "INV-2026-0005", month: "May 2026", amount: "7,890", status: "paid" },
    ],
  },
};

/* ============================================================
   BACKGROUND "LIVE AUTOPILOT" SIMULATION
   Purely mutates in-memory state so refreshing a page (or the
   Overview feed, which pages re-render from state) shows new
   activity over the course of a demo recording.
   ============================================================ */

const LIVE_EVENTS = [
  { action: "Reclaimed 3 unattached IPs", resource_id: "aws-network-cleanup" },
  { action: "Compressed cold storage tier", resource_id: "logs-archive" },
  { action: "Scaled inference node to match traffic", resource_id: "inference-prod-02" },
  { action: "Verified guardrail: spend cap at 71% of budget", resource_id: "org-policy" },
  { action: "Detected idle L4 GPU", resource_id: "research-sandbox" },
];
let liveIdx = 0;

if (typeof window !== "undefined") {
  setInterval(() => {
    const ev = LIVE_EVENTS[liveIdx % LIVE_EVENTS.length];
    liveIdx += 1;
    const entry = { actor: "Autopilot", action: ev.action, resource_id: ev.resource_id, status: "SUCCESS", timestamp: new Date().toISOString() };
    state.auditLogs.unshift(entry);
    state.auditLogs = state.auditLogs.slice(0, 40);
    state.governanceLogs.unshift({ id: uid("gov"), timestamp: entry.timestamp, actor: "Autopilot", action: ev.action, resource: ev.resource_id, status: "SUCCESS" });
    state.governanceLogs = state.governanceLogs.slice(0, 40);
    state.overview.recent_actions.unshift({ action: ev.action, resource_id: ev.resource_id });
    state.overview.recent_actions = state.overview.recent_actions.slice(0, 8);
  }, 22000);
}

/* ============================================================
   ROUTER
   ============================================================ */

function findAccount(id) {
  return state.cloudAccounts.find((a) => a.id === id);
}

function route(method, rawUrl, body) {
  const url = String(rawUrl).split("?")[0];

  // ---- auth ----
  if (method === "POST" && url === "/auth/login/") {
    return ok({ access: "demo-access-token", refresh: "demo-refresh-token" });
  }
  if (method === "POST" && url === "/auth/register/") {
    return ok({ access: "demo-access-token", refresh: "demo-refresh-token" });
  }
  if (method === "GET" && url === "/auth/me/") {
    return ok({ user: { email: state.user.email }, organizations: state.user.organizations });
  }

  // ---- overview ----
  if (method === "GET" && url === "/overview/") {
    return ok({ ...state.overview });
  }

  // ---- gpus ----
  if (method === "GET" && url === "/gpus") {
    return ok({ summary: state.gpus.summary, gpus: state.gpus.list });
  }

  // ---- infra ----
  if (method === "GET" && url === "/infra/overview") return ok(state.infra.overview);
  if (method === "GET" && url === "/infra/cloud-accounts") return ok(state.infra.accounts);
  if (method === "GET" && url === "/infra/regions") return ok(state.infra.regions);
  if (method === "GET" && url === "/infra/resources") return ok(state.infra.resources);

  // ---- optimizer ----
  if (method === "GET" && url === "/optimizer/") {
    return ok({ optimizations: state.optimizations });
  }
  if (method === "POST" && url === "/optimizer/apply/") {
    const opt = state.optimizations.find((o) => o.id === body?.id);
    if (opt) {
      opt.status = "executing";
      opt.execution_available = false;
      setTimeout(() => {
        opt.status = "committed";
        state.governanceLogs.unshift({ id: uid("gov"), timestamp: new Date().toISOString(), actor: "Autopilot", action: opt.title, resource: opt.resource, status: "SUCCESS" });
      }, 2200);
    }
    return ok({ success: true });
  }

  // ---- governance ----
  if (method === "GET" && url === "/governance/audit-logs") {
    return ok(state.governanceLogs);
  }

  // ---- savings ----
  if (method === "GET" && url === "/savings/overview") {
    return ok({ lifetime: state.savings.lifetime, current_month: state.savings.current_month, potential_monthly_savings: state.savings.potential_monthly_savings });
  }
  if (method === "GET" && url === "/savings/trend") return ok(state.savings.trend);
  if (method === "GET" && url === "/savings/recommendations") return ok({ recommendations: state.savings.recommendations });
  if (method === "GET" && url === "/savings/export/csv/") {
    const rows = ["date,cost", ...state.savings.trend.map((t) => `${t.date},${t.cost}`)];
    return okBlob(rows.join("\n"));
  }

  // ---- autopilot ----
  if (method === "GET" && url === "/autopilot/status/") return ok({ ...state.autopilotStatus });
  if (method === "POST" && url === "/autopilot/mode/") {
    const acc = state.autopilotStatus.accounts.find((a) => a.cloud_account_id === body?.cloud_account_id);
    if (acc) acc.mode = body.mode;
    return ok({ success: true });
  }
  if (method === "POST" && url === "/autopilot/run/") {
    state.governanceLogs.unshift({ id: uid("gov"), timestamp: new Date().toISOString(), actor: "Autopilot", action: "Manual run triggered — scan completed, 2 new opportunities found", resource: "org-wide", status: "SUCCESS" });
    return ok({ success: true, opportunities_found: 2 });
  }

  // ---- raw audit log page ----
  if (method === "GET" && url === "/audit-logs/") {
    return ok({ logs: state.auditLogs });
  }

  // ---- policy ----
  if (method === "GET" && url === "/policy/") return ok({ ...state.policy });
  if (method === "PATCH" && url === "/policy/") {
    Object.assign(state.policy, body);
    return ok({ ...state.policy });
  }

  // ---- safety ----
  if (method === "GET" && url === "/global-safety/") return ok({ ...state.globalSafety });
  if (method === "GET" && url === "/autopilot-settings/") return ok({ ...state.policy });
  if (method === "POST" && url === "/toggle-autopilot/") {
    state.globalSafety.autopilot_enabled = !state.globalSafety.autopilot_enabled;
    state.globalSafety.last_updated = new Date().toISOString();
    state.autopilotStatus.autopilot_enabled = state.globalSafety.autopilot_enabled;
    state.autopilotStatus.effective_status = state.globalSafety.autopilot_enabled ? "ENABLED" : "DISABLED";
    state.overview.autopilot.autopilot_enabled = state.globalSafety.autopilot_enabled;
    return ok({ autopilot_enabled: state.globalSafety.autopilot_enabled });
  }

  // ---- cloud accounts (settings) ----
  if (method === "GET" && url === "/cloud-accounts/") return ok(state.cloudAccounts);
  if (method === "POST" && url === "/cloud-accounts/") {
    const providerNames = { aws: "Amazon Web Services", azure: "Microsoft Azure", gcp: "Google Cloud Platform" };
    const deploymentUrls = {
      aws: "https://console.aws.amazon.com/cloudformation/home",
      azure: "https://portal.azure.com/",
      gcp: "https://console.cloud.google.com/",
    };
    const created = {
      id: uid("ca"),
      provider: providerNames[body.provider_code] || body.provider_code,
      provider_code: body.provider_code,
      account_identifier: body.account_identifier,
      status: "pending",
      deployment_status: "deployment_required",
      discovery_status: "pending",
      access_mode: body.mode || "RECOMMEND",
      created_at: new Date().toISOString(),
      last_verified_at: null,
      external_id: body.provider_code === "aws" ? uid("ext") : "",
      deployment: {
        launch_url: deploymentUrls[body.provider_code] || deploymentUrls.aws,
        stack_name: `autopilot-${body.provider_code}-${Math.floor(Math.random() * 9000 + 1000)}`,
        template_url: "",
        external_id: body.provider_code === "aws" ? uid("ext") : "",
        notes: "Deployment package generated. Open it in your cloud console to finish connecting this account.",
      },
    };
    state.cloudAccounts.unshift(created);
    return ok(created);
  }
  const verifyMatch = url.match(/^\/cloud-accounts\/([^/]+)\/verify\/$/);
  if (method === "POST" && verifyMatch) {
    const acc = findAccount(verifyMatch[1]);
    if (acc) {
      acc.status = "connected";
      acc.deployment_status = "connected";
      acc.discovery_status = "completed";
      acc.discovery_error = "";
      acc.last_verified_at = new Date().toISOString();
    }
    return ok(acc || {});
  }
  const deploymentOpenedMatch = url.match(/^\/cloud-accounts\/([^/]+)\/deployment-opened\/$/);
  if (method === "POST" && deploymentOpenedMatch) {
    const acc = findAccount(deploymentOpenedMatch[1]);
    if (acc && acc.status !== "connected") acc.deployment_status = "waiting_for_deployment";
    return ok(acc || {});
  }
  const discoveryMatch = url.match(/^\/cloud-accounts\/([^/]+)\/discover\/$/);
  if (method === "POST" && discoveryMatch) {
    const acc = findAccount(discoveryMatch[1]);
    if (acc) {
      acc.discovery_status = "completed";
      acc.discovery_error = "";
      acc.deployment_status = "connected";
    }
    return ok(acc || {});
  }
  const deleteMatch = url.match(/^\/cloud-accounts\/([^/]+)\/$/);
  if (method === "DELETE" && deleteMatch) {
    state.cloudAccounts = state.cloudAccounts.filter((a) => a.id !== deleteMatch[1]);
    return ok({ success: true });
  }

  // ---- team ----
  if (method === "GET" && url === "/members/") return ok(state.team.members);
  if (method === "POST" && url === "/members/add/") {
    state.team.members.push({ email: body.email, role: body.role || "VIEWER", joined_at: new Date().toISOString() });
    return ok({ success: true });
  }
  if (method === "DELETE" && url === "/members/remove/") {
    state.team.members = state.team.members.filter((m) => m.email !== body?.email);
    return ok({ success: true });
  }
  if (method === "PATCH" && url === "/members/role/") {
    const member = state.team.members.find((m) => m.email === body?.email);
    if (member) member.role = body.role;
    return ok({ success: true });
  }
  if (method === "GET" && url === "/invites/") return ok(state.team.invites);
  if (method === "POST" && url === "/invite/") {
    state.team.invites.push({ email: body.email, role: body.role || "VIEWER", status: "pending", created_at: new Date().toISOString(), expires_at: isoDaysAgo(-7) });
    return ok({ success: true });
  }
  if (method === "DELETE" && url === "/invite/cancel/") {
    state.team.invites = state.team.invites.filter((i) => i.email !== body?.email);
    return ok({ success: true });
  }
  if (method === "POST" && url === "/invite/resend/") return ok({ success: true });
  const acceptMatch = url.match(/^\/invite\/accept\/([^/]+)\/$/);
  if (method === "POST" && acceptMatch) return ok({ success: true });

  // ---- billing ----
  if (method === "GET" && url === "/billing/summary/") return ok(state.billing.summary);
  if (method === "GET" && url === "/billing/invoices/") return ok(state.billing.invoices);
  const exportMatch = url.match(/^\/billing\/invoices\/([^/]+)\/export\/([^/]+)\/$/);
  if (method === "GET" && exportMatch) {
    const [, invoiceId, format] = exportMatch;
    const invoice = state.billing.invoices.find((i) => i.id === invoiceId);
    if (format === "csv") {
      const text = `invoice,month,amount,status\n${invoice?.number},${invoice?.month},${invoice?.amount},${invoice?.status}`;
      return okBlob(text, "text/csv");
    }
    return okBlob(`Invoice ${invoice?.number} — ${invoice?.month} — $${invoice?.amount} — ${invoice?.status}`, "application/pdf");
  }

  // ---- fallback: never hard-crash the demo ----
  console.warn(`[mock api] Unhandled ${method} ${url}`);
  return ok({});
}

const api = {
  get: (url, config = {}) => route("GET", url, config?.params ? config.params : undefined),
  post: (url, body, config = {}) => route("POST", url, body, config),
  patch: (url, body, config = {}) => route("PATCH", url, body, config),
  put: (url, body, config = {}) => route("PUT", url, body, config),
  delete: (url, config = {}) => route("DELETE", url, config?.data),
};

export default api;
