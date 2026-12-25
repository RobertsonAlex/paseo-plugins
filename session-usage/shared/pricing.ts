import type { Metrics } from "./schema";

/** Standard, short-context USD/1M token equivalents, checked 2026-12-25.
 * https://developers.openai.com/api/docs/pricing
 * https://platform.claude.com/docs/en/about-claude/pricing
 * Deliberately not a bill: excludes tier/region/long-context premiums and tool fees.
 * Haiku 5.5 costs five times these rates on prompts over 100,000 tokens.
 */
export const PRICING_DATE = "2026-12-25";
type Rates = readonly [input: number, read: number, write: number, write1h: number, output: number];
const RATES: Record<string, Rates> = {
  "gpt-6.3-astra": [8, 0.4, 10, 10, 40],
  "gpt-6.2-astra": [8, 0.4, 10, 10, 40],
  "gpt-6.2-sol": [2, 0.1, 2.5, 2.5, 10],
  "gpt-6.1-sol": [2, 0.1, 2.5, 2.5, 10],
  "gpt-6.1-terra": [1, 0.05, 1.25, 1.25, 5],
  "gpt-6-astra": [10, 1, 12.5, 12.5, 50],
  "gpt-6-sol": [2, 0.2, 2.5, 2.5, 10],
  "gpt-6-luna": [0.1, 0.01, 0.125, 0.125, 0.5],
  "gpt-5.6-sol": [5, 0.5, 6.25, 6.25, 30],
  "gpt-5.6-terra": [2, 0.2, 2.5, 2.5, 12],
  "gpt-5.6-luna": [0.2, 0.02, 0.25, 0.25, 1.2],
  "gpt-5.5": [5, 0.5, 5, 5, 30],
  "gpt-5.4": [2.5, 0.25, 2.5, 2.5, 15],
  "claude-fable-5-2": [8, 0.2, 10, 16, 40],
  "claude-mythos-5-2": [8, 0.2, 10, 16, 40],
  "claude-fable-5-1": [10, 0.25, 12.5, 20, 50],
  "claude-mythos-5-1": [10, 0.25, 12.5, 20, 50],
  "claude-fable-5": [10, 1, 12.5, 20, 50],
  "claude-mythos-5": [10, 1, 12.5, 20, 50],
  "claude-opus-5-6": [4, 0.2, 5, 8, 20],
  "claude-opus-5-5": [4, 0.2, 5, 8, 20],
  "claude-opus-5": [5, 0.5, 6.25, 10, 25],
  "claude-opus-4-8": [5, 0.5, 6.25, 10, 25],
  "claude-opus-4-7": [5, 0.5, 6.25, 10, 25],
  "claude-opus-4-6": [5, 0.5, 6.25, 10, 25],
  "claude-opus-4-5": [5, 0.5, 6.25, 10, 25],
  "claude-opus-4-1": [15, 1.5, 18.75, 30, 75],
  "claude-opus-4": [15, 1.5, 18.75, 30, 75],
  "claude-sonnet-5-6": [2, 0.1, 2.5, 4, 10],
  "claude-sonnet-5-5": [2, 0.1, 2.5, 4, 10],
  "claude-sonnet-5": [2, 0.2, 2.5, 4, 10],
  "claude-sonnet-4-6": [3, 0.3, 3.75, 6, 15],
  "claude-sonnet-4-5": [3, 0.3, 3.75, 6, 15],
  "claude-sonnet-4": [3, 0.3, 3.75, 6, 15],
  "claude-haiku-5-5": [0.1, 0.01, 0.125, 0.2, 0.5],
  "claude-haiku-4-5": [1, 0.1, 1.25, 2, 5],
  "claude-3-5-haiku": [0.8, 0.08, 1, 1.6, 4],
};

export function estimateCost(model: string, metrics: Metrics): number | null {
  // Router IDs such as "anthropic/claude-sonnet-4.5" use the base model rate.
  const normalized = model.replace(/^.*\//, "").replace(/^(claude-[a-z]+-\d+)\.(\d+)/, "$1-$2").replace(/-\d{8}$/, "").replace(/-\d{4}-\d{2}-\d{2}$/, "");
  const rates = RATES[normalized];
  const { uncachedTokens: input, cacheReadTokens: read, cacheWriteTokens: write, outputTokens: output } = metrics;
  if (!rates || input === null || read === null || write === null || output === null) return null;
  const oneHour = metrics.cacheWrite1hTokens ?? 0;
  return (input * rates[0] + read * rates[1] + Math.max(0, write - oneHour) * rates[2] + oneHour * rates[3] + output * rates[4]) / 1_000_000;
}
