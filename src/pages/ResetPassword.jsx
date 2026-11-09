// src/pages/ResetPassword.jsx

import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  KeyRound,
  TriangleAlert,
} from "lucide-react";
import { resetPassword } from "../api/password.api";

function Field({ label, children, hint }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">{label}</label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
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

function AuthShell({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 overflow-hidden rounded-[2rem] border border-border bg-card shadow-2xl shadow-black/5">
        <div className="relative hidden lg:flex flex-col justify-between p-10 xl:p-12 bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.16),transparent_38%),linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0))] border-r border-border">
          <div className="absolute inset-0 opacity-60 bg-[linear-gradient(to_bottom_right,transparent_0%,transparent_42%,rgba(59,130,246,0.06)_42%,rgba(59,130,246,0.06)_58%,transparent_58%,transparent_100%)] bg-[length:24px_24px]" />

          <div className="relative z-10 space-y-8">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                <Sparkles className="h-6 w-6" />
              </div>
              <div>
                <div className="text-xl font-semibold tracking-tight">Autopilot</div>
                <div className="text-sm text-muted-foreground">Secure password recovery</div>
              </div>
            </div>

            <div className="space-y-5 max-w-md">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                Trusted recovery flow
              </span>

              <h1 className="text-4xl xl:text-5xl font-semibold tracking-tight leading-tight">
                {title}
              </h1>

              <p className="text-base xl:text-lg text-muted-foreground leading-8 max-w-md">
                {subtitle}
              </p>
            </div>
          </div>

          <div className="relative z-10 grid gap-4">
            {[
              "Clear instructions with visible loading states",
              "Secure password updates with immediate feedback",
              "A recovery experience that feels polished and calm",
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

        <div className="p-6 sm:p-8 lg:p-10 xl:p-12 flex items-center justify-center">
          <div className="w-full max-w-md">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ResetPassword() {
  const { uid, token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (loading) return;

    setError("");

    if (!password || !confirm) {
      setError("Please fill in both password fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      await resetPassword(uid, token, password);
      setDone(true);
      navigate("/login", {
        state: {
          message: "Password updated successfully. Please sign in.",
        },
      });
    } catch (err) {
      setError(err.response?.data?.detail || "Reset failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Create a new password"
      subtitle="Choose a strong password and return to your account with a secure reset flow."
    >
      <div className="text-center space-y-3 mb-8 lg:hidden">
        <div className="mx-auto h-16 w-16 rounded-3xl border border-border bg-primary/10 flex items-center justify-center text-primary">
          <KeyRound className="h-8 w-8" />
        </div>
        <h2 className="text-3xl font-semibold tracking-tight">Reset password</h2>
        <p className="text-sm sm:text-base text-muted-foreground leading-6">
          Set a new password for your account.
        </p>
      </div>

      <div className="hidden lg:block mb-8 text-center space-y-3">
        <div className="mx-auto h-16 w-16 rounded-3xl border border-border bg-primary/10 flex items-center justify-center text-primary">
          <KeyRound className="h-8 w-8" />
        </div>
        <h2 className="text-3xl font-semibold tracking-tight">Reset password</h2>
        <p className="text-sm sm:text-base text-muted-foreground leading-6">
          Set a new password for your account.
        </p>
      </div>

      {done ? (
        <div className="rounded-[1.75rem] border border-emerald-500/20 bg-emerald-500/10 p-6 shadow-sm space-y-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 shrink-0">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Password updated</h3>
              <p className="text-sm leading-6 text-emerald-700/90">
                Your password has been reset successfully. You will be redirected to sign in.
              </p>
            </div>
          </div>
          <Link
            to="/login"
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5"
          >
            Go to login <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <Field label="New password" hint="Use a strong password with at least 8 characters.">
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Create a new password"
                className="w-full rounded-2xl border border-border bg-background px-4 py-3.5 pr-12 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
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
            <PasswordStrength value={password} />
          </Field>

          <Field label="Confirm new password" hint="Re-enter the same password to avoid mistakes.">
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm your password"
                className="w-full rounded-2xl border border-border bg-background px-4 py-3.5 pr-12 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/10"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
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

          {error ? (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-700">
              <div className="flex items-start gap-3">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Updating password…
              </>
            ) : (
              <>
                Update password <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>

          <div className="text-center text-sm text-muted-foreground">
            Need to start over?{" "}
            <Link to="/forgot-password" className="font-medium text-primary hover:underline">
              Request a new reset link
            </Link>
          </div>
        </form>
      )}
    </AuthShell>
  );
}