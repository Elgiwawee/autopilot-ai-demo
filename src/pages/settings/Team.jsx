// src/pages/settings/Team.jsx
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  getMembers,
  inviteMember,
  removeMember,
  updateRole,
  getInvites,
  cancelInvite,
  resendInvite,
} from "../../api/team.api";
import toast from "react-hot-toast";
import {
  Users,
  UserPlus,
  Mail,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Loader2,
  Sparkles,
  AlertTriangle,
  RefreshCcw,
  CheckCircle2,
  XCircle,
  Clock,
  Send,
  Trash2,
  RotateCcw,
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

function LoadingState({ message = "Loading team data…" }) {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="rounded-[2rem] border border-border bg-card px-6 py-5 shadow-sm flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <div>
          <div className="font-medium">Loading team</div>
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
            <h2 className="text-xl font-semibold">Team data could not be loaded</h2>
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

function RoleBadge({ role }) {
  const config = {
    OWNER: "border-amber-500/20 bg-amber-500/10 text-amber-600",
    ADMIN: "border-blue-500/20 bg-blue-500/10 text-blue-600",
    VIEWER: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600",
  };
  const className = config[role] || "border-border bg-muted/20 text-muted-foreground";
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${className}`}>
      {role}
    </span>
  );
}

function InviteStatusBadge({ status }) {
  const config = {
    pending: "border-amber-500/20 bg-amber-500/10 text-amber-600",
    accepted: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600",
    expired: "border-red-500/20 bg-red-500/10 text-red-600",
  };
  const className = config[status] || "border-border bg-muted/20 text-muted-foreground";
  const label = status || "Pending";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium ${className}`}>
      {status === "pending" && <Clock className="h-3 w-3" />}
      {status === "accepted" && <CheckCircle2 className="h-3 w-3" />}
      {status === "expired" && <XCircle className="h-3 w-3" />}
      {label.charAt(0).toUpperCase() + label.slice(1)}
    </span>
  );
}

// --------------------------------------------
// Main Component
// --------------------------------------------
export default function Team() {
  const [members, setMembers] = useState([]);
  const [invites, setInvites] = useState([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("VIEWER");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Load data
  async function loadMembers() {
    try {
      const res = await getMembers();
      setMembers(res);
    } catch (err) {
      console.error("Failed to load members", err);
      throw err;
    }
  }

  async function loadInvites() {
    try {
      const res = await getInvites();
      setInvites(res);
    } catch (err) {
      console.error("Failed to load invites", err);
      throw err;
    }
  }

  async function loadAll() {
    setError(null);
    setLoading(true);
    try {
      await Promise.all([loadMembers(), loadInvites()]);
    } catch (err) {
      setError("Team data could not be loaded. Please refresh and try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  // Invite
  async function handleInvite() {
    if (!email) {
      toast.error("Email is required");
      return;
    }
    setSubmitting(true);
    try {
      await inviteMember({ email, role });
      toast.success(`Invitation sent to ${email}`);
      setEmail("");
      await loadInvites();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to invite");
    } finally {
      setSubmitting(false);
    }
  }

  // Remove member
  async function handleRemove(email) {
    if (!confirm(`Remove ${email} from the team?`)) return;
    try {
      await removeMember({ email });
      toast.success(`${email} removed`);
      await loadMembers();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to remove member");
    }
  }

  // Update role
  async function handleRoleChange(email, newRole) {
    try {
      await updateRole({ email, role: newRole });
      toast.success(`Role updated for ${email}`);
      await loadMembers();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to update role");
    }
  }

  // Cancel invite
  async function handleCancel(email) {
    if (!confirm(`Cancel invite for ${email}?`)) return;
    try {
      await cancelInvite({ email });
      toast.success(`Invite cancelled for ${email}`);
      await loadInvites();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to cancel invite");
    }
  }

  // Resend invite
  async function handleResend(email) {
    try {
      await resendInvite({ email });
      toast.success(`Invite resent to ${email}`);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to resend invite");
    }
  }

  if (loading) return <LoadingState message="Loading team members and invites…" />;
  if (error) return <ErrorState message={error} onRetry={loadAll} />;

  return (
    <div className="space-y-8 pb-6">
      {/* HERO */}
      <div className="rounded-[2rem] border border-border bg-card shadow-sm overflow-hidden">
        <div className="px-5 sm:px-6 py-6 sm:py-7 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.10),transparent_40%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0))]">
          <div className="space-y-3 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm w-fit">
              <Users className="h-3.5 w-3.5 text-primary" />
              Team management
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
              Manage your team
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-7 max-w-2xl">
              Invite new members, assign roles, and control access to your Autopilot workspace.
            </p>
          </div>
        </div>
      </div>

      {/* INVITE SECTION */}
      <SectionCard
        title="Invite new member"
        subtitle="Send an invitation email to join your workspace."
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label htmlFor="email" className="block text-sm font-medium mb-1">
              Email address
            </label>
            <input
              id="email"
              className="input w-full transition-all duration-300"
              placeholder="colleague@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="sm:w-48">
            <label htmlFor="role" className="block text-sm font-medium mb-1">
              Role
            </label>
            <select
              id="role"
              className="input w-full transition-all duration-300"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="VIEWER">Viewer</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <div className="flex items-end">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleInvite}
              disabled={submitting || !email}
              className="inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              {submitting ? "Sending…" : "Send Invitation"}
            </motion.button>
          </div>
        </div>
        <div className="mt-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Shield className="h-3 w-3" /> 
            {role === "ADMIN" ? "Admins can manage team members and settings." : "Viewers can view optimizations but not take actions."}
          </span>
        </div>
      </SectionCard>

      {/* PENDING INVITES */}
      <SectionCard
        title="Pending invites"
        subtitle="Invitations that are still waiting to be accepted."
        action={
          invites.length > 0 && (
            <span className="inline-flex items-center rounded-full border border-border bg-muted/20 px-2.5 py-1 text-xs font-medium text-muted-foreground">
              {invites.length} pending
            </span>
          )
        }
      >
        {invites.length === 0 ? (
          <div className="rounded-[1.75rem] border border-dashed border-border bg-muted/10 p-8 text-center">
            <div className="text-lg font-medium">No pending invites</div>
            <p className="mt-2 text-sm text-muted-foreground">
              All invitations have been accepted or cancelled.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {invites.map((invite) => (
              <div
                key={invite.email}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border border-border bg-background hover:shadow-sm transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <Mail className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <div className="font-medium">{invite.email}</div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                      <span>Sent: {new Date(invite.created_at).toLocaleDateString()}</span>
                      <span>•</span>
                      <span>Expires: {new Date(invite.expires_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <RoleBadge role={invite.role} />
                  <InviteStatusBadge status={invite.status || "pending"} />
                  <button
                    onClick={() => handleResend(invite.email)}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/20 px-3 py-1 text-xs font-medium text-muted-foreground hover:bg-muted/40 transition"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Resend
                  </button>
                  <button
                    onClick={() => handleCancel(invite.email)}
                    className="inline-flex items-center gap-1 rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-xs font-medium text-red-500 hover:bg-red-500/20 transition"
                  >
                    <XCircle className="h-3 w-3" />
                    Cancel
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* TEAM MEMBERS */}
      <SectionCard
        title="Team members"
        subtitle="Current members and their roles."
        action={
          <span className="inline-flex items-center rounded-full border border-border bg-muted/20 px-2.5 py-1 text-xs font-medium text-muted-foreground">
            {members.length} members
          </span>
        }
      >
        {members.length === 0 ? (
          <div className="rounded-[1.75rem] border border-dashed border-border bg-muted/10 p-8 text-center">
            <div className="text-lg font-medium">No members yet</div>
            <p className="mt-2 text-sm text-muted-foreground">
              Invite your first team member to collaborate.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-muted-foreground text-xs uppercase tracking-wider">
                  <th className="text-left py-3 px-2 font-medium">Email</th>
                  <th className="text-left py-3 px-2 font-medium">Role</th>
                  <th className="text-left py-3 px-2 font-medium">Joined</th>
                  <th className="text-right py-3 px-2 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map((member) => (
                  <tr key={member.email} className="border-b border-border/60 hover:bg-muted/5 transition">
                    <td className="py-3 px-2 font-medium">{member.email}</td>
                    <td className="py-3 px-2">
                      {member.role === "OWNER" ? (
                        <RoleBadge role="OWNER" />
                      ) : (
                        <select
                          value={member.role}
                          onChange={(e) => handleRoleChange(member.email, e.target.value)}
                          className="bg-transparent border border-border rounded-full px-3 py-1 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-primary"
                        >
                          <option value="ADMIN">Admin</option>
                          <option value="VIEWER">Viewer</option>
                        </select>
                      )}
                    </td>
                    <td className="py-3 px-2 text-muted-foreground">
                      {new Date(member.joined_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-2 text-right">
                      {member.role !== "OWNER" && (
                        <button
                          onClick={() => handleRemove(member.email)}
                          className="inline-flex items-center gap-1 rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-xs font-medium text-red-500 hover:bg-red-500/20 transition"
                        >
                          <Trash2 className="h-3 w-3" />
                          Remove
                        </button>
                      )}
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