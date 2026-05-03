import { useState } from "react";
import { developers, Task } from "@/lib/mockData";
import { estimate } from "@/lib/estimator";

export function EstimateForm({ onCreate }: { onCreate: (t: Task) => void }) {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [devId, setDevId] = useState(developers[0].id);
  const [result, setResult] = useState<ReturnType<typeof estimate> | null>(null);

  const dev = developers.find(d => d.id === devId)!;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !desc.trim()) return;
    const r = estimate({ description: desc, historicalAvg: dev.historicalAvg, workload: dev.workload });
    setResult(r);
    onCreate({
      id: Date.now(),
      title, description: desc, developerId: devId,
      storyPoints: r.storyPoints, hours: r.hours, confidence: r.confidence,
      status: "Backlog",
    });
    setTitle(""); setDesc("");
  };

  const fieldCls = "w-full rounded-lg border border-border bg-input px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <form onSubmit={submit} className="glass rounded-2xl p-6">
      <h3 className="mb-4 text-lg font-bold">
        <span className="gradient-text">New Estimate</span>
      </h3>
      <div className="space-y-3">
        <input className={fieldCls} placeholder="Task title" value={title} onChange={e => setTitle(e.target.value)} maxLength={120} />
        <textarea className={fieldCls + " min-h-24 resize-none"} placeholder="Describe the work — mention things like 'database', 'refactor', 'API', 'auth'..." value={desc} onChange={e => setDesc(e.target.value)} maxLength={600} />
        <select className={fieldCls} value={devId} onChange={e => setDevId(Number(e.target.value))}>
          {developers.map(d => (
            <option key={d.id} value={d.id}>{d.name} — {d.seniority} ({Math.round(d.workload*100)}% load)</option>
          ))}
        </select>
        <button type="submit"
          className="w-full rounded-lg py-2.5 font-semibold transition hover:brightness-110 active:scale-[0.99]"
          style={{ background: "var(--gradient-primary)", color: "var(--primary-foreground)", boxShadow: "var(--shadow-glow)" }}>
          Estimate Story Points
        </button>
      </div>

      {result && (
        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          <Stat label="Story Pts" value={result.storyPoints} />
          <Stat label="Hours" value={result.hours} />
          <Stat label="Confidence" value={`${result.confidence}%`} />
        </div>
      )}
    </form>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-border bg-secondary/40 p-3">
      <div className="font-mono text-xl font-bold gradient-text">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}
