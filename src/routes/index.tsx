import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/")({
  component: LoginPage,
  head: () => ({
    meta: [
      { title: "Sign in · Sprint Oracle — Agile Story Point Estimator" },
      { name: "description", content: "AI-assisted Agile story point estimation. Predict timelines from historical data, complexity, and team workload." },
    ],
  }),
});

function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => { if (user) navigate({ to: "/dashboard" }); }, [user, navigate]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim().length < 2 || password.length < 4) {
      setErr("Enter a username and password (min 4 chars).");
      return;
    }
    login(username.trim());
    navigate({ to: "/dashboard" });
  };

  const fieldCls = "w-full rounded-lg border border-border bg-input px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <main className="relative grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <div className="absolute inset-0 grid-bg opacity-40" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12">
          <div className="flex items-center gap-2 font-mono text-sm tracking-widest text-muted-foreground">
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: "var(--primary)", boxShadow: "var(--shadow-glow)" }} />
            SPRINT_ORACLE / v0.1
          </div>
          <div>
            <h1 className="text-5xl font-bold leading-tight">
              Estimate sprints<br />
              <span className="gradient-text">with confidence.</span>
            </h1>
            <p className="mt-6 max-w-md text-muted-foreground">
              Sprint Oracle blends historical velocity, NLP-driven complexity scoring,
              and live developer workload to produce defensible story-point estimates —
              before commitments are made.
            </p>
            <div className="mt-10 grid max-w-md grid-cols-3 gap-3 text-center">
              {[["α=1.4","complexity"],["β=0.6","historical"],["γ=0.5","workload"]].map(([k,v]) => (
                <div key={k} className="glass rounded-xl p-3">
                  <div className="font-mono text-lg gradient-text">{k}</div>
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{v}</div>
                </div>
              ))}
            </div>
          </div>
          <p className="font-mono text-xs text-muted-foreground">
            Estimate = (α·Complexity) + (β·HistAvg) · (1 + γ·Workload)
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <form onSubmit={submit} className="glass w-full max-w-md rounded-2xl p-8">
          <h2 className="text-2xl font-bold">Welcome back</h2>
          <p className="mt-1 text-sm text-muted-foreground">Sign in to access your sprint dashboard.</p>

          <div className="mt-6 space-y-3">
            <label className="block">
              <span className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">Username</span>
              <input className={fieldCls} value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs uppercase tracking-wider text-muted-foreground">Password</span>
              <input type="password" className={fieldCls} value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" />
            </label>
            {err && <p className="text-sm" style={{ color: "var(--destructive)" }}>{err}</p>}
            <button type="submit"
              className="mt-2 w-full rounded-lg py-3 font-semibold transition hover:brightness-110 active:scale-[0.99]"
              style={{ background: "var(--gradient-primary)", color: "var(--primary-foreground)", boxShadow: "var(--shadow-glow)" }}>
              Sign in →
            </button>
            <p className="text-center text-xs text-muted-foreground">
              Prototype mode · any credentials work · <Link to="/dashboard" className="underline hover:text-primary">skip to demo</Link>
            </p>
          </div>
        </form>
      </div>
    </main>
  );
}
