// "Подобрано для тебя" — transparent rule-based matching.
// It is an algorithm result based on the test answers, not a scientific prediction.
//
// Weights (of the known parameters only):
//   direction 40 %, interests 20 %, budget 15 %, format 10 %, time 10 %, goal 5 %.
// Hard constraints (the item is excluded): grade outside the published range,
// published age outside the range, deadline passed / season closed.
// A parameter that the organiser did not publish (or the user did not answer) is NOT
// counted as a match: it is removed from the denominator and listed as unknown.
import { opportunities } from "../data/opportunities.js";
import { interestProfile } from "../data/questions.js";
import { actuality, ACTIVE_STATUSES } from "./catalog.js";

export const WEIGHTS = { direction: 0.4, interests: 0.2, budget: 0.15, format: 0.1, time: 0.1, goal: 0.05 };

export const GOAL_TYPES = {
  try: ["trial", "excursion", "openday", "workshop"],
  admission: ["consultation", "openday", "course"],
  skills: ["course", "club", "workshop"],
  compete: ["contest", "hackathon"],
  help: ["volunteering"],
  network: ["mentoring", "hackathon", "workshop", "openday"],
};
export const GOALS = Object.keys(GOAL_TYPES);

// The test asks for grade (8–11), not age; typical age is grade + 6..7.
const ageRangeForGrade = (g) => [g + 5, g + 7];

/** Hard constraints. Returns a reason code when the item must be excluded. */
export function hardBlock(o, prefs) {
  const a = actuality(o);
  if (a === "closed") return "closed";
  if (prefs.grade !== undefined && o.grade && (prefs.grade < o.grade[0] || prefs.grade > o.grade[1])) return "grade";
  if (prefs.grade !== undefined && o.age) {
    const [lo, hi] = ageRangeForGrade(prefs.grade);
    if (hi < o.age[0] || lo > o.age[1]) return "age";
  }
  return null;
}

/**
 * Component scores in 0..1, or null when unknown.
 * ctx: { prefs, results (ranked careers), current, answers, goal, ratings (saved simulator results) }
 */
export function components(o, ctx) {
  const { prefs, results = [], current, answers = {}, goal, ratings = {} } = ctx;
  const out = {};

  // Direction: chosen/first direction = 1, second = 0.6, third = 0.4.
  const order = [current, ...results.map((r) => r.id).filter((id) => id !== current)];
  const rank = order.findIndex((c) => c && o.careers.includes(c));
  // An item whose main direction is the user's one fits better than one where it is secondary.
  const primary = o.careers[0] === order[rank] ? 1 : 0.8;
  out.direction = current ? (rank === 0 ? primary : rank === 1 ? 0.6 * primary : rank === 2 ? 0.4 * primary : 0) : null;

  // Interests: test answers (interests, activities, skills, situation, values) and, when the user rated
  // a simulator 1–5, how much they liked that work (30% of the interest score).
  const profile = interestProfile(answers);
  const per = o.careers.map((c) => {
    const r = ratings[c]?.rating;
    const liked = Number.isInteger(r) && r >= 1 && r <= 5 ? (r - 1) / 4 : null;
    if (profile && liked !== null) return 0.7 * (profile[c] ?? 0) + 0.3 * liked;
    if (profile) return profile[c] ?? 0;
    return liked;
  });
  const known = per.filter((v) => v !== null);
  out.interests = known.length ? Math.max(...known) : null;

  out.budget = prefs.budget === undefined || o.price === null || o.price === undefined ? null : o.price <= prefs.budget ? 1 : 0;

  if (!prefs.format || !o.format) out.format = null;
  else out.format = prefs.format === "any" || o.format === "hybrid" || o.format === prefs.format ? 1 : 0;

  if (prefs.hours === undefined || !o.commitment) out.time = null;
  else out.time = o.commitment === "once" ? 1 : prefs.hours >= 3 ? 1 : 0.3;

  out.goal = goal ? (GOAL_TYPES[goal]?.includes(o.type) ? 1 : 0) : null;
  return out;
}

export function scoreOf(comp) {
  let num = 0;
  let den = 0;
  for (const [k, w] of Object.entries(WEIGHTS)) {
    if (comp[k] === null || comp[k] === undefined) continue;
    num += w * comp[k];
    den += w;
  }
  return den ? { score: num / den, coverage: den } : { score: 0, coverage: 0 };
}

/** Item conditions the organiser did not publish (shown as "уточнить"). */
export function unknownFacts(o) {
  const u = [];
  if (o.price === null || o.price === undefined) u.push("price");
  if (!o.format) u.push("format");
  if (!o.grade && !o.age) u.push("age");
  if (!o.date && !o.deadline) u.push("date");
  if (o.status === "check" || o.status === "expected") u.push("nextDate");
  return u;
}

export function recommend(ctx, list = opportunities, limit = 5) {
  return list
    .filter((o) => !hardBlock(o, ctx.prefs))
    .map((o) => {
      const comp = components(o, ctx);
      const { score, coverage } = scoreOf(comp);
      const unknownParams = Object.keys(WEIGHTS).filter((k) => comp[k] === null);
      const act = actuality(o);
      return { item: o, comp, score, coverage, unknownParams, unknownFacts: unknownFacts(o), actual: ACTIVE_STATUSES.includes(act) };
    })
    .filter((r) => r.comp.direction === null || r.comp.direction > 0)
    // Current (open/ongoing) items first: past events are only suggestions to ask about the next run.
    .sort((a, b) => Number(b.actual) - Number(a.actual) || b.score - a.score || b.coverage - a.coverage)
    .slice(0, limit);
}

/** Small personal boost for catalog relevance sorting (0..40). */
export function personalScorer(ctx) {
  if (!ctx.current) return null;
  return (o) => (hardBlock(o, ctx.prefs) ? -50 : Math.round(scoreOf(components(o, ctx)).score * 40));
}
