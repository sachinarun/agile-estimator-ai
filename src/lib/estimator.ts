// Mirror of the Python analytical engine logic — used by the frontend prototype.
// Formula: Estimate = (alpha * Complexity) + (beta * HistoricalAvg) * (1 + gamma * Workload)

const KEYWORDS: Record<string, number> = {
  database: 2, refactor: 3, api: 1.5, migration: 3, security: 2.5,
  auth: 2, integration: 2, performance: 2, optimize: 1.5, ui: 1,
  bug: 1, test: 1, deploy: 1.5, schema: 2, microservice: 2.5,
};

export function complexityScore(text: string): number {
  const t = text.toLowerCase();
  let score = 1;
  for (const [kw, w] of Object.entries(KEYWORDS)) {
    if (t.includes(kw)) score += w;
  }
  // length factor
  score += Math.min(3, t.split(/\s+/).length / 25);
  return Math.min(10, Math.round(score * 10) / 10);
}

export interface EstimateInput {
  description: string;
  historicalAvg: number; // hours
  workload: number; // 0..1
}

export interface EstimateResult {
  complexity: number;
  storyPoints: number;
  hours: number;
  confidence: number;
}

export function estimate({ description, historicalAvg, workload }: EstimateInput): EstimateResult {
  const alpha = 1.4, beta = 0.6, gamma = 0.5;
  const complexity = complexityScore(description);
  const hours = (alpha * complexity) + (beta * historicalAvg) * (1 + gamma * workload);
  const sp = Math.max(1, Math.round(hours / 4));
  // Confidence drops with high workload and very high complexity
  const confidence = Math.round(Math.max(35, 95 - workload * 30 - complexity * 3));
  return {
    complexity,
    storyPoints: sp,
    hours: Math.round(hours * 10) / 10,
    confidence,
  };
}
