import { Task, Developer } from "@/lib/mockData";

const STATUS_TONE: Record<Task["status"], string> = {
  "Backlog": "var(--muted-foreground)",
  "In Progress": "var(--primary)",
  "Review": "var(--warning)",
  "Done": "var(--success)",
};

export function TaskRow({ task, dev }: { task: Task; dev?: Developer }) {
  const tone = STATUS_TONE[task.status];
  return (
    <div className="glass flex items-center gap-4 rounded-xl p-4 transition hover:border-primary/40">
      <div className="flex flex-col items-center justify-center rounded-lg px-3 py-2"
        style={{ background: "var(--gradient-primary)", color: "var(--primary-foreground)", minWidth: 56 }}>
        <span className="font-mono text-xl font-bold leading-none">{task.storyPoints}</span>
        <span className="text-[10px] uppercase tracking-wider opacity-80">SP</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h4 className="truncate font-semibold">{task.title}</h4>
          <span className="rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider"
            style={{ background: `color-mix(in oklab, ${tone} 20%, transparent)`, color: tone }}>
            {task.status}
          </span>
        </div>
        <p className="truncate text-sm text-muted-foreground">{task.description}</p>
      </div>
      <div className="hidden text-right text-xs text-muted-foreground sm:block">
        <div className="font-mono text-foreground">{task.hours}h</div>
        <div>{dev?.name ?? "—"}</div>
      </div>
      <div className="hidden w-16 text-right sm:block">
        <div className="font-mono text-sm" style={{ color: task.confidence > 75 ? "var(--success)" : task.confidence > 55 ? "var(--warning)" : "var(--destructive)" }}>
          {task.confidence}%
        </div>
        <div className="text-[10px] uppercase tracking-wider text-muted-foreground">conf.</div>
      </div>
    </div>
  );
}
