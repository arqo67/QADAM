// Local, anonymous product analytics.
// Everything stays in this browser (localStorage); nothing is sent anywhere.
// The data describes only sessions that happened in this browser — it is not
// a statistic about all QADAM users and must never be shown as one.
import { readJSON, writeJSON, removeKey, isObj } from "./storage.js";

export const ANALYTICS_KEY = "qadam.analytics.v1";
const MAX_EVENTS = 3000;

/** Events measured by the app itself. */
export const FACT_EVENTS = [
  "assessment_started",
  "assessment_completed",
  "simulation_completed",
  "opportunity_viewed",
  "opportunity_saved",
  "contact_draft_created",
  "contact_opened",
  "roadmap_completed",
];
/** Events that only the user can report; QADAM cannot verify them. */
export const SELF_EVENTS = [
  "contact_sent_self_reported",
  "response_received_self_reported",
  "participation_agreed_self_reported",
  "participation_completed_self_reported",
  "contact_failed_self_reported",
];
export const EVENTS = [...FACT_EVENTS, ...SELF_EVENTS];

/** Allowed payload keys: no answers, names, notes or free text ever leave the event log. */
const ALLOWED_PROPS = new Set(["id", "career", "channel", "score", "goal"]);

const randomId = () =>
  (globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2)).slice(0, 13);

function load() {
  const d = readJSON(ANALYTICS_KEY);
  if (isObj(d) && typeof d.sid === "string" && Array.isArray(d.events)) {
    return {
      sid: d.sid,
      started: typeof d.started === "string" ? d.started : new Date().toISOString(),
      events: d.events.filter((e) => isObj(e) && EVENTS.includes(e.e) && typeof e.at === "string" && typeof e.sid === "string"),
    };
  }
  return { sid: randomId(), started: new Date().toISOString(), events: [] };
}

let cache = null;
const listeners = new Set();
const data = () => (cache ??= load());

export function track(e, props = {}) {
  if (!EVENTS.includes(e)) return;
  const d = data();
  const p = {};
  for (const [k, v] of Object.entries(props)) if (ALLOWED_PROPS.has(k) && v !== undefined && v !== null) p[k] = String(v).slice(0, 60);
  // A new object each time, so React (useSyncExternalStore) sees the change.
  cache = { ...d, events: [...d.events, { e, at: new Date().toISOString(), sid: d.sid, ...(Object.keys(p).length ? { p } : {}) }].slice(-MAX_EVENTS) };
  writeJSON(ANALYTICS_KEY, cache);
  listeners.forEach((l) => l());
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getAnalytics() {
  return data();
}

/** Starts a new anonymous testing session (e.g. when another pupil tests on the same device). */
export function newSession() {
  cache = { ...data(), sid: randomId(), started: new Date().toISOString() };
  writeJSON(ANALYTICS_KEY, cache);
  listeners.forEach((l) => l());
}

export function clearAnalytics() {
  removeKey(ANALYTICS_KEY);
  cache = { sid: randomId(), started: new Date().toISOString(), events: [] };
  listeners.forEach((l) => l());
}

/**
 * Summary of the local log.
 * Main metric: unique anonymous participants (session ids) who completed the test and AFTER that
 * self-reported sending an appeal to a local organisation, divided by participants who completed the test.
 * Repeated clicks in one session count once. Target 60 %. No baseline is invented: until there are
 * completed tests, the value is null.
 */
export function summarize(events = data().events) {
  const counts = Object.fromEntries(EVENTS.map((e) => [e, 0]));
  const unique = Object.fromEntries(EVENTS.map((e) => [e, new Set()]));
  const sessions = new Map();
  for (const ev of [...events].sort((a, b) => a.at.localeCompare(b.at))) {
    counts[ev.e]++;
    unique[ev.e].add(ev.sid + "|" + (ev.p?.id ?? ""));
    if (!sessions.has(ev.sid)) sessions.set(ev.sid, { seen: new Set(), sentAfterTest: false });
    const s = sessions.get(ev.sid);
    if (ev.e === "contact_sent_self_reported" && s.seen.has("assessment_completed")) s.sentAfterTest = true;
    s.seen.add(ev.e);
  }
  const completed = [...sessions.values()].filter((s) => s.seen.has("assessment_completed"));
  const sent = completed.filter((s) => s.sentAfterTest);
  return {
    counts,
    uniqueCounts: Object.fromEntries(EVENTS.map((e) => [e, unique[e].size])),
    sessions: sessions.size,
    completedSessions: completed.length,
    sentSessions: sent.length,
    mainMetric: completed.length ? sent.length / completed.length : null,
    target: 0.6,
  };
}

export function toJSON(d = data()) {
  return JSON.stringify(
    {
      note: "QADAM local analytics. Anonymous; collected only in this browser; not a statistic about all users.",
      exportedAt: new Date().toISOString(),
      summary: summarize(d.events),
      events: d.events,
    },
    null,
    2,
  );
}

const csvCell = (v) => {
  const s = String(v ?? "");
  return /[",\n;]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
};

export function toCSV(d = data()) {
  const rows = [["event", "kind", "timestamp", "session", "opportunity", "career", "channel"]];
  for (const ev of d.events)
    rows.push([ev.e, SELF_EVENTS.includes(ev.e) ? "self_reported" : "fact", ev.at, ev.sid, ev.p?.id, ev.p?.career, ev.p?.channel]);
  return rows.map((r) => r.map(csvCell).join(",")).join("\n");
}

export function download(filename, text, type) {
  try {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}
