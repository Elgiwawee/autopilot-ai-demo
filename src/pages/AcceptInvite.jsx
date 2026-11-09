import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Users,
  KeyRound,
  TriangleAlert,
} from "lucide-react";
import api from "../api/client";

function Field({ label, children, hint }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">{label}</label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-10">
      <div className="rounded-[2rem] border border-border bg-card px-6 py-5 shadow-sm flex items-center gap-3">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <div>
          <div className="font-medium">Checking invitation</div>
          <div className="text-sm text-muted-foreground">Verifying your invite and organization details…</div>
        </div>
      </div>
    </div>
  );
}

function ErrorCard({ title, message, action }) {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg rounded-[2rem] border border-border bg-card shadow-2xl shadow-black/5 overflow-hidden">
        <div className="px-6 sm:px-8 py-10 text-center space-y-5">
          <div className="mx-auto h-16 w-16 rounded-3xl border border-red-500/20 bg-red-500/10 flex items-center justify-center text-red-600">
            <TriangleAlert className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-7">{message}</p>
          </div>
          {action}
        </div>
      </div>
    </div>
  );
}

function PasswordStrength({ value }) {
  const strength = useMemo(() => {
    if (!value) return { label: "Use at least 8 characters", width: "0%", tone: "bg-muted" };

    let score = 0;
    if (value.length >= 8) score += 1;
    if (/[A-Z]/.test(value)) score += 1;
    if (/[0-9]/.test(value)) score += 1;
    if (/[^A-Za-z0-9]/.test(value)) score += 1;

    if (score <= 1) return { label: "Weak password", width: "25%", tone: "bg-red-500" };
    if (score === 2) return { label: "Fair password", width: "50%", tone: "bg-amber-500" };
    if (score === 3) return { label: "Strong password", width: "75%", tone: "bg-blue-500" };
    return { label: "Very strong", width: "100%", tone: "bg-emerald-500" };
  }, [value]);

  return (
    <div className="space-y-2">
      <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
        <div className={`h-full ${strength.tone} transition-all`} style={{ width: strength.width }} />
      </div>
      <div className="text-xs text-muted-foreground">{strength.label}</div>
    </div>
  );
}

export default function AcceptInvite() {
  const navigate = useNavigate();
  const { token } = useParams();

  const [invite, setInvite] = useState(null);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    password: "",
    confirm_password: "",
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    let alive = true;

    async function loadInvite() {
      try {
        const res = await api.get(`/invite/accept/${token}/`);
        if (!alive) return;
        setInvite(res.data);
      } catch (err) {
        if (!alive) return;
        setError(err.response?.data?.error || "Invitation not found or has expired.");
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    }

    loadInvite();

    return () => {
      alive = false;
    };
  }, [token]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (submitting) return;

    if (!form.first_name.trim() || !form.last_name.trim() || !form.password || !form.confirm_password) {
      setError("Please complete all fields before continuing.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (form.password !== form.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setSubmitting(true);

      const res = await api.post(`/invite/accept/${token}/`, {
        first_name: form.first_name,
        last_name: form.last_name,
        password: form.password,
      });

      localStorage.setItem("token", res.data.access);
      localStorage.setItem("refresh", res.data.refresh);

      navigate("/overview");
    } catch (err) {
      setError(err.response?.data?.error || "Unable to accept invitation. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <LoadingState />;

  if (error && !invite) {
    return (
      <ErrorCard
        title="Invitation unavailable"
        message={error}
        action={
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate("/login")}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5"
            >
              Go to login <ArrowRight className="h-4 w-4" />
            </button>
            <Link
              to="/"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-border bg-background px-5 py-3 text-sm font-medium text-foreground transition hover:bg-muted/30"
            >
              Back home
            </Link>
          </div>
        }
      />
    );
  }

  const organizationName = invite?.organization || invite?.organization_name || "your organization";
  const role = invite?.role || "Member";

  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 overflow-hidden rounded-[2rem] border border-border bg-card shadow-2xl shadow-black/5">
        {/* LEFT PANEL */}
        <div className="relative hidden lg:flex flex-col justify-between p-10 xl:p-12 bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.16),transparent_38%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0))] border-r border-border">
          <div className="absolute inset-0 opacity-60 bg-[linear-gradient(to_bottom_right,transparent_0%,transparent_42%,rgba(59,130,246,0.06)_42%,rgba(59,130,246,0.06)_58%,transparent_58%,transparent_100%)] bg-[length:24px_24px]" />

          <div className="relative z-10 space-y-8">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                <Sparkles className="h-6 w-6" />
              </div>
              <div>
                <div className="text-xl font-semibold tracking-tight">Autopilot</div>
                <div className="text-sm text-muted-foreground">Secure invitation onboarding</div>
              </div>
            </div>

            <div className="space-y-5 max-w-md">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                Trusted invite flow
              </span>

              <h1 className="text-4xl xl:text-5xl font-semibold tracking-tight leading-tight">
                Join your team with a secure, polished onboarding experience.
              </h1>

              <p className="text-base xl:text-lg text-muted-foreground leading-8 max-w-md">
                Set up your profile, create a secure password, and step into your organization without friction.
              </p>
            </div>
          </div>

          <div className="relative z-10 grid gap-4">
            {[
              "Invitation verified before account creation",
              "Protected onboarding with clear feedback",
              "Access aligned to your assigned role",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-2xl border border-border bg-background/70 px-4 py-3 shadow-sm backdrop-blur">
                <div className="h-9 w-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                  <CheckCircle2 className="h-4.5 w-4.5" />
                </div>
                <span className="text-sm font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="p-6 sm:p-8 lg:p-10 xl:p-12 flex items-center justify-center">
          <form onSubmit={handleSubmit} className="w-full max-w-md space-y-6">
            <div className="text-center space-y-3">
              <div className="mx-auto h-16 w-16 rounded-3xl border border-border bg-primary/10 flex items-center justify-center">
                <ShieldCheck className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-3xl font-semibold tracking-tight">Join organization</h2>
              <p className="text-sm sm:text-base text-muted-foreground leading-6">
                Complete your profile to access <span className="font-medium text-foreground">{organizationName}</span>.
              </p>
            </div>

            <div className="rounded-[1.5rem] border border-border bg-muted/20 p-4 sm:p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground mb-1">Invitation details</div>
                  <div className="font-semibold text-base">{organizationName}</div>
                </div>
                <span className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground">
                  <Users className="h-3.5 w-3.5 mr-1.5 text-primary" />
                  {role}
                </span>
              </div>
              <p className="text-sm text-muted-foreground leading-6">
                You will join the workspace with the role assigned by your administrator.
              </p>
            </div>

            {error ? (
              <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-700">
                {error}
              </div>
            ) : null}

            <div className="space-y-4">
              <Field label="First name" hint="This will be shown on your profile and audit trail.">
                <input
                  type="text"
                  placeholder="e.g. Aisha"
                  className="w-full rounded-2xl border border-border bg-background px-4 py-3.5 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/10"
                  value={form.first_name}
                  onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                />
              </Field>

              <Field label="Last name" hint="Use the name your organization recognizes.">
                <input
                  type="text"
                  placeholder="e.g. Ibrahim"
                  className="w-full rounded-2xl border border-border bg-background px-4 py-3.5 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/10"
                  value={form.last_name}
                  onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                />
              </Field>

              <Field label="Password" hint="Choose a secure password for your new account.">
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    className="w-full rounded-2xl border border-border bg-background px-4 py-3.5 pr-12 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/10"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute inset-y-0 right-0 flex items-center px-4 text-muted-foreground hover:text-foreground transition"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                <PasswordStrength value={form.password} />
              </Field>

              <Field label="Confirm password" hint="Re-enter the same password to continue.">
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    className="w-full rounded-2xl border border-border bg-background px-4 py-3.5 pr-12 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/10"
                    value={form.confirm_password}
                    onChange={(e) => setForm({ ...form, confirm_password: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    className="absolute inset-y-0 right-0 flex items-center px-4 text-muted-foreground hover:text-foreground transition"
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  >
                    {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </Field>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating your account…
                </>
              ) : (
                <>
                  Join organization <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            <div className="text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link to="/login" className="font-medium text-primary hover:underline">
                Sign in
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
