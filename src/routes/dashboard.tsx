import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { developers, initialTasks, Task } from "@/lib/mockData";
import { WorkloadCard } from "@/components/WorkloadCard";
import { TaskRow } from "@/components/TaskRow";
import { EstimateForm } from "@/components/EstimateForm";

export const Route = createFileRoute("/dashboard")({
  component: DashboardPage,
  head: () => ({
    meta: [
      { title: "Dashboard · Sprint Oracle" },
      { name: "description", content: "View tasks, estimate new work, and monitor developer workloads in real time." },
    ],
  }),
});

function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  useEffect(() => {
    // small client guard (mock auth)
    const t = setTimeout(() => { if (!user) navigate({ to: "/" }); }, 50);
    return () => clearTimeout(t);
  }, [user, navigate]);

  const totalSp = tasks.reduce((s, t) => s + t.storyPoints, 0);
  const avgConf = Math.round(tasks.reduce((s, t) => s + t.confidence, 0) / tasks.length);
  const avgLoad = Math.round((developers.reduce((s, d) => s + d.workload, 0) / developers.length) * 100);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-border bg-background/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link to="/dashboard" className="flex items-center gap-2">
            <span className="inline-block h-2 w-2 rounded-full" style={{ background: "var(--primary)", boxShadow: "var(--shadow-glow)" }} />
            <span className="font-mono text-sm tracking-widest">SPRINT_ORACLE</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:inline">@{user?.username ?? "guest"}</span>
            <button onClick={() => { logout(); navigate({ to: "/" }); }}
              className="rounded-lg border border-border bg-secondary px-3 py-1.5 text-sm transition hover:border-primary/40">
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <section className="mb-8">
          <h1 className="text-3xl font-bold sm:text-4xl">
            Sprint <span className="gradient-text">overview</span>
          </h1>
          <p className="mt-2 text-muted-foreground">
            Estimates blend NLP complexity, historical velocity, and live workload.
          </p>
        </section>

        <section className="mb-10 grid gap-4 sm:grid-cols-3">
          <Kpi label="Total story points" value={totalSp} suffix="SP" />
          <Kpi label="Avg confidence" value={`${avgConf}%`} />
          <Kpi label="Team workload" value={`${avgLoad}%`} />
        </section>

        <section className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">Active tasks</h2>
              <span className="font-mono text-xs text-muted-foreground">{tasks.length} items</span>
            </div>
            <div className="space-y-3">
              {tasks.map(t => (
                <TaskRow key={t.id} task={t} dev={developers.find(d => d.id === t.developerId)} />
              ))}
            </div>

            <div className="mb-4 mt-10 flex items-center justify-between">
              <h2 className="text-xl font-bold">Developer workload</h2>
              <span className="font-mono text-xs text-muted-foreground">live</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {developers.map(d => <WorkloadCard key={d.id} dev={d} />)}
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <EstimateForm onCreate={t => setTasks(prev => [t, ...prev])} />
          </aside>
        </section>
      </main>

      <footer className="border-t border-border py-6 text-center font-mono text-xs text-muted-foreground">
        Estimate = (α·Complexity) + (β·HistAvg) · (1 + γ·Workload) · α=1.4 β=0.6 γ=0.5
      </footer>
    </div>
  );
}

function Kpi({ label, value, suffix }: { label: string; value: string | number; suffix?: string }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="font-mono text-3xl font-bold gradient-text">{value}</span>
        {suffix && <span className="text-sm text-muted-foreground">{suffix}</span>}
      </div>
    </div>
  );
}
