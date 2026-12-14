// Pure state logic (no React): validation, v1 → v2 migration, status transitions.
import { questions, CORE_QUESTIONS, CUSTOM_BUDGET_MAX } from "../data/questions.js";
import { careerIds } from "../data/careers.js";
import { readJSON, readRaw, isObj, isStrArr } from "../lib/storage.js";
import { isISODate } from "../lib/time.js";
import { STATUSES, statusRank } from "../lib/status.js";

export const KEY_V1 = "qadam.progress.v1";
export const KEY_V2 = "qadam.progress.v2";

const OLD_TASKS = { today: "t-sim", week: "d2", month: "m-project", local: "d5", future: "m-review" };

export const initialState = {
  v: 2,
  lang: "ru",
  answers: {},
  step: 0,
  finished: false,
  direction: null,
  saved: [],
  tasks: {},
  challenges: {},
  actions: {},
  goal: null,
  compare: [],
  // When the user last answered (or postponed) the "what happened?" question, per opportunity.
  outcomeAsked: {},
  // Typed budget (₸) when the budget answer is "custom".
  budgetCustom: null,
  // Simulator interest ratings 1–5 and step results live in `challenges`.
};

const questionIds = new Set(questions.map((q) => q.id));
const GOALS = new Set(["try", "admission", "skills", "compete", "help", "network"]);

function sanitizeHistory(h) {
  if (!Array.isArray(h)) return [];
  return h
    .filter((e) => isObj(e) && STATUSES.includes(e.status) && typeof e.at === "string" && !Number.isNaN(Date.parse(e.at)))
    .map((e) => ({ status: e.status, at: e.at, auto: e.auto === true, ...(e.migrated ? { migrated: true } : {}) }))
    .slice(-50);
}

export function sanitizeAction(a) {
  if (!isObj(a)) return null;
  const out = {
    status: STATUSES.includes(a.status) ? a.status : null,
    history: sanitizeHistory(a.history),
    note: typeof a.note === "string" ? a.note.slice(0, 1000) : "",
    nextDate: isISODate(a.nextDate) ? a.nextDate : null,
    viewed: a.viewed === true,
    opened: a.opened === true,
  };
  return out;
}

/** Validates any stored object (v1 or v2 shape) into the v2 state. Unknown fields are dropped. */
export function parseState(r, now = new Date().toISOString()) {
  if (!isObj(r)) return { ...initialState };
  const s = { ...initialState, lang: r.lang === "kz" ? "kz" : "ru" };
  if (typeof r.direction === "string" && careerIds.has(r.direction)) s.direction = r.direction;
  if (isObj(r.answers) && Object.values(r.answers).every(isStrArr)) {
    s.answers = Object.fromEntries(
      questions.flatMap((q) => {
        const ids = (r.answers[q.id] || []).filter((id) => q.options.some((o) => o.id === id)).slice(0, q.max);
        return ids.length ? [[q.id, ids]] : [];
      }),
    );
    // Finished = every question that existed when the test was taken is answered; questions added later
    // are offered on the results page instead of silently discarding a finished test.
    s.finished = r.finished === true && CORE_QUESTIONS.every((q) => s.answers[q.id]);
    s.step = Number.isInteger(r.step) && r.step >= 0 && r.step < questions.length ? r.step : 0;
  }
  if (isStrArr(r.saved)) s.saved = Array.from(new Set(r.saved));
  if (isObj(r.tasks))
    s.tasks = Object.fromEntries(
      Object.entries(r.tasks)
        .filter(([c, ids]) => careerIds.has(c) && isStrArr(ids))
        .map(([c, ids]) => [c, Array.from(new Set(ids.map((id) => OLD_TASKS[id] ?? id)))]),
    );
  if (isObj(r.challenges))
    s.challenges = Object.fromEntries(
      Object.entries(r.challenges).flatMap(([c, d]) => {
        if (!careerIds.has(c) || !isObj(d) || !Number.isInteger(d.attempts) || d.attempts < 1) return [];
        const max = Number.isInteger(d.max) && d.max >= 1 && d.max <= 10 ? d.max : 1;
        if (!Number.isInteger(d.score) || d.score < 0 || d.score > max) return [];
        const out = { score: d.score, attempts: Math.min(d.attempts, 999) };
        if (max > 1) out.max = max;
        if (Number.isInteger(d.last) && d.last >= 0 && d.last <= max) out.last = d.last;
        if (Number.isInteger(d.rating) && d.rating >= 1 && d.rating <= 5) out.rating = d.rating;
        return [[c, out]];
      }),
    );
  if (isObj(r.actions)) {
    s.actions = {};
    for (const [id, a] of Object.entries(r.actions)) {
      const clean = sanitizeAction(a);
      if (!clean) continue;
      // v1 → v2: "opened" link and "reported" contact become statuses with a migrated history entry.
      if (!r.v) {
        if (a.reported === true) clean.status = "sent";
        else if (a.opened === true) clean.status = "opened";
        if (clean.status) clean.history = [{ status: clean.status, at: now, auto: !a.reported, migrated: true }];
      }
      s.actions[id] = clean;
    }
  }
  // Saved items always have at least the "saved" status.
  for (const id of s.saved) {
    const a = s.actions[id];
    if (!a) s.actions[id] = { ...sanitizeAction({}), status: "saved", history: [{ status: "saved", at: now, auto: true, ...(r.v ? {} : { migrated: true }) }] };
    else if (!a.status) {
      a.status = "saved";
      a.history.unshift({ status: "saved", at: now, auto: true });
    }
  }
  if (typeof r.goal === "string" && GOALS.has(r.goal)) s.goal = r.goal;
  if (Number.isFinite(r.budgetCustom) && r.budgetCustom >= 0 && r.budgetCustom <= CUSTOM_BUDGET_MAX) s.budgetCustom = Math.round(r.budgetCustom);
  if (isObj(r.outcomeAsked))
    s.outcomeAsked = Object.fromEntries(
      Object.entries(r.outcomeAsked).filter(([id, at]) => typeof id === "string" && id.length < 80 && typeof at === "string" && !Number.isNaN(Date.parse(at))).slice(0, 200),
    );
  if (isStrArr(r.compare)) s.compare = r.compare.filter((c) => careerIds.has(c)).slice(0, 2);
  return s;
}

/** Load v2; if missing, migrate v1 (v1 itself is kept untouched as a backup). */
export function loadState() {
  const v2 = readJSON(KEY_V2);
  if (v2) return { state: parseState(v2), migrated: false };
  const v1raw = readRaw(KEY_V1);
  if (v1raw) {
    try {
      return { state: parseState(JSON.parse(v1raw)), migrated: true };
    } catch {
      /* corrupted v1 — start clean but do not delete it */
    }
  }
  return { state: { ...initialState }, migrated: false };
}

/** Pure helper: apply a status change to the actions map. */
export function withStatus(actions, id, status, { auto = false, at = new Date().toISOString() } = {}) {
  const prev = actions[id] ?? sanitizeAction({});
  // Automatic statuses never lower a status the user (or the app) has already reached.
  if (auto && prev.status && statusRank(prev.status) >= statusRank(status)) return actions;
  if (prev.status === status) return actions;
  return {
    ...actions,
    [id]: { ...prev, status, history: [...prev.history, { status, at, auto }].slice(-50), ...(status === "opened" ? { opened: true } : {}) },
  };
}

