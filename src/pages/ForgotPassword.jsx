// src/pages/ForgotPassword.jsx

import { useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, MailCheck, ArrowRight, ShieldCheck, Sparkles, TriangleAlert } from "lucide-react";
import { forgotPassword } from "../api/password.api";

function Field({ label, children, hint }) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-foreground">{label}</label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function LoadingCard() {
  return (
    <button
      disabled
      className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 opacity-70 cursor-not-allowed"
    >
      <Loader2 className="h-4 w-4 animate-spin" />
      Sending reset link…
    </button>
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
                <div className="text-sm text-muted-foreground">Secure account access</div>
              </div>
            </div>

            <div className="space-y-5 max-w-md">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                Protected recovery flow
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
              "Clear recovery steps with instant feedback",
              "Secure delivery of password reset instructions",
              "Built to feel polished and trustworthy",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 rounded-2xl border border-border bg-background/70 px-4 py-3 shadow-sm backdrop-blur">
                <div className="h-9 w-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                  <MailCheck className="h-4.5 w-4.5" />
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

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      await forgotPassword(email);
      setDone(true);
    } catch (err) {
      setError(err.response?.data?.detail || "Unable to process request. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email address and we will send a secure reset link if the account exists."
    >
      <div className="text-center space-y-3 mb-8 lg:hidden">
        <div className="mx-auto h-16 w-16 rounded-3xl border border-border bg-primary/10 flex items-center justify-center text-primary">
          <Sparkles className="h-8 w-8" />
        </div>
        <h2 className="text-3xl font-semibold tracking-tight">Forgot password</h2>
        <p className="text-sm sm:text-base text-muted-foreground leading-6">
          We will send a reset link to your inbox.
        </p>
      </div>

      <div className="hidden lg:block mb-8 text-center space-y-3">
        <div className="mx-auto h-16 w-16 rounded-3xl border border-border bg-primary/10 flex items-center justify-center text-primary">
          <Sparkles className="h-8 w-8" />
        </div>
        <h2 className="text-3xl font-semibold tracking-tight">Forgot password</h2>
        <p className="text-sm sm:text-base text-muted-foreground leading-6">
          We will send a reset link to your inbox.
        </p>
      </div>

      {done ? (
        <div className="rounded-[1.75rem] border border-emerald-500/20 bg-emerald-500/10 p-6 shadow-sm space-y-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 shrink-0">
              <MailCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Check your email</h3>
              <p className="text-sm leading-6 text-emerald-700/90">
                If this email exists, a password reset link has been sent.
              </p>
            </div>
          </div>
          <Link
            to="/login"
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5"
          >
            Back to login <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-5">
          <Field label="Email address" hint="Use the email tied to your Autopilot account.">
            <input
              type="email"
              className="w-full rounded-2xl border border-border bg-background px-4 py-3.5 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/10"
              placeholder="admin@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </Field>

          {error ? (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-700">
              <div className="flex items-start gap-3">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            </div>
          ) : null}

          {loading ? (
            <LoadingCard />
          ) : (
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5"
            >
              Send reset link <ArrowRight className="h-4 w-4" />
            </button>
          )}

          <div className="text-center text-sm text-muted-foreground">
            Remembered your password?{" "}
            <Link to="/login" className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </div>
        </form>
      )}
    </AuthShell>
  );
}