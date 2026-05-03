import { Developer } from "@/lib/mockData";

export function WorkloadCard({ dev }: { dev: Developer }) {
  const pct = Math.round(dev.workload * 100);
  const tone =
    pct > 75 ? "var(--destructive)" :
    pct > 50 ? "var(--warning)" :
    "var(--success)";

  return (
    <div className="glass rounded-xl p-5 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-glow)]">
      <div className="flex items-center gap-3">
        <div
          className="grid h-11 w-11 place-items-center rounded-full font-mono text-sm font-bold"
          style={{ background: "var(--gradient-primary)", color: "var(--primary-foreground)" }}
        >
          {dev.avatar}
        </div>
        <div className="flex-1">
          <div className="font-semibold">{dev.name}</div>
          <div className="text-xs text-muted-foreground">{dev.seniority} · ~{dev.historicalAvg}h avg</div>
        </div>
        <div className="font-mono text-lg font-bold" style={{ color: tone }}>{pct}%</div>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${pct}%`, background: tone, boxShadow: `0 0 12px ${tone}` }}
        />
      </div>
    </div>
  );
}
