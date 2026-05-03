export interface Developer {
  id: number;
  name: string;
  seniority: "Junior" | "Mid" | "Senior" | "Staff";
  workload: number; // 0..1
  historicalAvg: number; // hours per task
  avatar: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  developerId: number;
  storyPoints: number;
  hours: number;
  confidence: number;
  status: "Backlog" | "In Progress" | "Review" | "Done";
}

export const developers: Developer[] = [
  { id: 1, name: "Ada Okafor", seniority: "Staff", workload: 0.82, historicalAvg: 6.2, avatar: "AO" },
  { id: 2, name: "Liam Tanaka", seniority: "Senior", workload: 0.55, historicalAvg: 7.4, avatar: "LT" },
  { id: 3, name: "Maya Rivera", seniority: "Mid", workload: 0.38, historicalAvg: 9.1, avatar: "MR" },
  { id: 4, name: "Noah Patel", seniority: "Junior", workload: 0.21, historicalAvg: 12.5, avatar: "NP" },
];

export const initialTasks: Task[] = [
  { id: 1, title: "Refactor auth API", description: "Refactor authentication API with JWT rotation", developerId: 1, storyPoints: 8, hours: 28, confidence: 78, status: "In Progress" },
  { id: 2, title: "Database migration", description: "Migration to Postgres with new schema", developerId: 2, storyPoints: 13, hours: 42, confidence: 65, status: "Backlog" },
  { id: 3, title: "Dashboard UI polish", description: "Polish dashboard UI components", developerId: 3, storyPoints: 3, hours: 9, confidence: 88, status: "Review" },
  { id: 4, title: "Fix mobile bug", description: "Bug fix on mobile navigation", developerId: 4, storyPoints: 2, hours: 5, confidence: 92, status: "Done" },
];
