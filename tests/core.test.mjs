import { test } from "node:test";
import assert from "node:assert/strict";
import { parseState, withStatus } from "../src/state/persist.js";
import { opportunities, OPPORTUNITY_TYPES } from "../src/data/opportunities.js";
import { organizations } from "../src/data/organizations.js";
import { careerIds } from "../src/data/careers.js";
import { questions, rankCareers, preferencesFrom } from "../src/data/questions.js";
import { filterCatalog, sortCatalog, actuality, fitsFormat } from "../src/lib/catalog.js";
import { recommend, components, scoreOf, hardBlock, WEIGHTS } from "../src/lib/recommend.js";
import { buildMessage, waLink, formatPhone, routeLinks } from "../src/lib/contact.js";
import { buildICS } from "../src/lib/ics.js";
import { buildRoadmap, roadmapProgress } from "../src/data/roadmap.js";
import { summarize, toCSV } from "../src/lib/analytics.js";

const allAnswers = Object.fromEntries(questions.map((q) => [q.id, [q.options[0].id]]));

test("data: every opportunity is complete and sourced", () => {
  const ids = new Set();
  for (const o of opportunities) {
    assert.ok(!ids.has(o.id), "duplicate id " + o.id);
    ids.add(o.id);
    assert.ok(organizations[o.org], o.id + " org");
    assert.ok(OPPORTUNITY_TYPES.includes(o.type), o.id + " type");
    assert.ok(o.careers.length && o.careers.every((c) => careerIds.has(c)), o.id + " careers");
    for (const k of ["title", "summary", "details", "benefit"]) assert.ok(o[k]?.ru && o[k]?.kz, o.id + " " + k + " ru/kz");
    assert.ok(o.sources.length > 0 && o.sources.every((s) => /^https:\/\//.test(s.url)), o.id + " sources");
    assert.ok(/^https?:\/\//.test(o.website.ru) && /^https?:\/\//.test(o.website.kz), o.id + " website");
    assert.ok(["open", "consult", "recurring", "expected", "check", "closed"].includes(o.status), o.id + " status");
    assert.ok(o.verifiedAt, o.id + " verifiedAt");
    assert.ok(o.price === null || Number.isFinite(o.price), o.id + " price");
    if (["check", "expected", "closed"].includes(o.status)) assert.ok(o.lastHeld || o.statusNote, o.id + " past item needs lastHeld");
  }
  assert.ok(opportunities.length >= 20, "at least 20 records");
});

test("data: coordinates only from organisations with a cited OSM source", () => {
  for (const org of Object.values(organizations)) if (org.coords) assert.ok(org.coordsSource, org.id);
});

test("migration v1 → v2 keeps user data", () => {
  const v1 = { lang: "kz", answers: allAnswers, finished: true, step: 3, saved: ["kstu-admissions", "gone"], tasks: { it: ["today", "local"] }, challenges: { it: { score: 1, attempts: 1 } }, actions: { "keu-admissions": { viewed: true, opened: true, reported: true }, x: { viewed: true } } };
  const s = parseState(v1, "2026-12-14T00:00:00.000Z");
  assert.equal(s.lang, "kz");
  assert.equal(s.finished, true);
  assert.deepEqual(s.tasks.it, ["t-sim", "d5"]);
  assert.equal(s.actions["keu-admissions"].status, "sent");
  assert.equal(s.actions["kstu-admissions"].status, "saved");
  assert.ok(s.saved.includes("gone"), "unknown ids are not deleted");
  assert.equal(s.actions.x.status, null);
});

test("parseState rejects garbage safely", () => {
  for (const bad of [null, 5, "x", [], { answers: { grade: [1] } }, { actions: { a: { status: "hacked", history: "x" } } }]) {
    const s = parseState(bad);
    assert.equal(typeof s.lang, "string");
  }
  assert.equal(parseState({ actions: { a: { status: "hacked" } } }).actions.a.status, null);
  assert.equal(parseState({ answers: allAnswers, finished: true, v: 2 }).finished, true);
  const partial = { ...allAnswers };
  delete partial.format;
  assert.equal(parseState({ answers: partial, finished: true }).finished, false);
});

test("auto statuses never lower a status; self statuses are recorded", () => {
  let a = withStatus({}, "o", "opened", { auto: true });
  a = withStatus(a, "o", "sent");
  const same = withStatus(a, "o", "drafted", { auto: true });
  assert.equal(same, a);
  assert.equal(a.o.status, "sent");
  assert.deepEqual(a.o.history.map((h) => [h.status, h.auto]), [["opened", true], ["sent", false]]);
});

test("catalog: actual filter hides closed, unknown age kept unless strict", () => {
  const all = filterCatalog(opportunities, {});
  assert.ok(all.every((o) => actuality(o) !== "closed"));
  const age = filterCatalog(opportunities, { age: "15" });
  assert.ok(age.length > 0);
  assert.ok(filterCatalog(opportunities, { age: "15", strict: "1" }).every((o) => o.age));
  assert.ok(filterCatalog(opportunities, { free: "1" }).every((o) => o.price === 0));
  assert.ok(filterCatalog(opportunities, { q: "медицин" }).every((o) => o.careers.includes("medicine") || /медицин/i.test(JSON.stringify(o))));
  assert.ok(filterCatalog(opportunities, { status: "closed" }).length >= 1);
  assert.equal(fitsFormat({ format: "hybrid" }, "online"), true);
  assert.equal(fitsFormat({ format: null }, "online"), null);
  const byPrice = sortCatalog(all, "price", "ru");
  assert.ok(byPrice[0].price === 0);
});

test("recommend: weights, renormalisation, hard constraints", () => {
  assert.equal(Object.values(WEIGHTS).reduce((a, b) => a + b, 0).toFixed(2), "1.00");
  const prefs = preferencesFrom(allAnswers);
  const results = rankCareers(allAnswers);
  const ctx = { prefs, results, current: "medicine", answers: allAnswers, goal: null };
  const recs = recommend(ctx);
  assert.ok(recs.length >= 1 && recs.length <= 5);
  assert.ok(recs.every((r) => actuality(r.item) !== "closed"));
  // unknown params are removed from the denominator, not counted as a match
  const o = { careers: ["medicine"], price: null, format: null, commitment: null, type: "trial", status: "open" };
  const c = components(o, { ...ctx, prefs: { budget: 0, format: "online", hours: 1 } });
  assert.equal(c.budget, null);
  assert.equal(c.format, null);
  const { score, coverage } = scoreOf(c);
  assert.ok(coverage < 1 && score <= 1);
  // hard grade constraint
  assert.equal(hardBlock({ grade: [10, 11], status: "open" }, { grade: 8 }), "grade");
  assert.equal(hardBlock({ status: "closed" }, {}), "closed");
});

test("contact message uses only grade and direction", () => {
  const m = buildMessage({ lang: "ru", goal: "trial", grade: 10, careerName: "Финансы", title: "X" });
  assert.match(m, /^Здравствуйте! Я учусь в 10 классе в Караганде\./);
  assert.match(m, /профессиональную пробу/);
  const k = buildMessage({ lang: "kz", goal: "price", careerName: "Қаржы" });
  assert.match(k, /^Сәлеметсіз бе!/);
  assert.equal(waLink("+7 701 818 49 98", "a b"), "https://wa.me/77018184998?text=a%20b");
  assert.equal(formatPhone("+77212564422"), "+7 (7212) 56-44-22");
  assert.match(routeLinks([49.8, 73.1]).dgis, /2gis\.kz\/karaganda\/directions\/points\/%7C73\.1%2C49\.8/);
});

test("ics is valid and escaped", () => {
  const ics = buildICS({ uid: "a", date: "2026-12-21", title: "Тест, задача; ок", description: "line1\nline2", now: new Date("2026-12-14T00:00:00Z") });
  assert.match(ics, /DTSTART;VALUE=DATE:20261221\r\n/);
  assert.match(ics, /DTEND;VALUE=DATE:20261222\r\n/);
  assert.ok(ics.includes("SUMMARY:Тест\\, задача\\; ок"));
  const long = buildICS({ uid: "b", date: "2026-12-21", title: "Очень длинное название ".repeat(8) });
  const lines = long.split("\r\n");
  assert.ok(lines.every((l) => new TextEncoder().encode(l).length <= 75));
  assert.ok(lines.some((l) => l.startsWith(" ")), "long lines are folded");
  assert.ok(ics.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75));
});

test("roadmap: periods, auto steps, progress", () => {
  const state = { actions: { "kstu-design": { status: "sent", history: [{ status: "sent", at: "2026-12-01T00:00:00Z" }] } }, challenges: { design: { score: 1, attempts: 1 } }, tasks: {} };
  const tasks = buildRoadmap("design", {}, { state });
  assert.deepEqual([...new Set(tasks.map((t) => t.period))], ["today", "week", "month"]);
  for (const t of tasks) assert.ok(t.title.ru && t.title.kz && t.result.ru && t.time.kz, t.id);
  assert.ok(tasks.find((t) => t.id === "t-sim").auto);
  assert.ok(tasks.find((t) => t.id === "d5").auto, "appeal sent");
  assert.ok(tasks.find((t) => t.id === "m-join").hint, "no reply for 5+ days → gentle hint");
  const p = roadmapProgress(tasks, ["d2"]);
  assert.equal(p.done, 4);
});

test("analytics summary: no invented baseline", () => {
  assert.equal(summarize([]).mainMetric, null);
  const ev = (e, sid) => ({ e, sid, at: "2026-12-14T00:00:00Z" });
  const s = summarize([ev("assessment_completed", "a"), ev("contact_sent_self_reported", "a"), ev("assessment_completed", "b")]);
  assert.equal(s.mainMetric, 0.5);
  const csv = toCSV({ events: [ev("contact_sent_self_reported", "a")] });
  assert.match(csv, /self_reported/);
});

test("dates are readable in both languages without relying on ICU", async () => {
  const { formatDate, formatDateTime } = await import("../src/lib/time.js");
  assert.equal(formatDate("2026-12-20", "ru"), "20 декабря 2026");
  assert.equal(formatDate("2026-12-20", "kz"), "2026 ж. 20 желтоқсан");
  assert.equal(formatDate("garbage", "ru"), "");
  assert.equal(formatDateTime("2026-12-14T04:05:00Z", "ru"), "14 декабря 2026, 09:05");
});

// ---------- Final release ----------
import { CORE_QUESTIONS, maxScore, unansweredScored } from "../src/data/questions.js";
import { simulations, simResult, isSolved } from "../src/data/simulations.js";
import { nextStep } from "../src/lib/journey.js";
import { STATUSES as ST, SELF_STATUSES as SELF } from "../src/lib/status.js";

const OLD9 = { grade: ["10"], interests: ["apps"], subjects: ["informatics"], profession: ["it"], activities: ["bot"], skills: ["logic"], hours: ["3"], budget: ["5000"], format: ["any"] };

test("test: 12 questions, grades 7–12, 'unsure' and budget options", () => {
  assert.equal(questions.length, 12);
  assert.deepEqual(questions.find((q) => q.id === "grade").options.map((o) => o.id), ["7", "8", "9", "10", "11", "12"]);
  assert.ok(questions.find((q) => q.id === "profession").options.some((o) => o.id === "unsure"));
  const budget = questions.find((q) => q.id === "budget").options.map((o) => o.id);
  assert.ok(budget.includes("custom") && budget.includes("unknown"));
  for (const q of questions) for (const o of q.options) assert.ok(o.label.ru && o.label.kz, q.id + "/" + o.id + " translated");
});

test("test taken before new questions stays finished; score uses answered questions only", () => {
  const s = parseState({ v: 2, answers: OLD9, finished: true, step: 8 });
  assert.equal(s.finished, true, "finished test is not lost");
  assert.equal(CORE_QUESTIONS.length, 9);
  assert.equal(unansweredScored(OLD9).length, 3);
  const r = rankCareers(OLD9);
  assert.equal(r[0].id, "it");
  assert.equal(r[0].max, maxScore(OLD9));
  assert.ok(r[0].score <= 100 && r[0].score > 0);
  // deterministic: same answers → same result
  assert.deepEqual(rankCareers(OLD9), r);
});

test("budget: custom amount, unknown = not used, never limits careers", () => {
  assert.equal(preferencesFrom({ budget: ["custom"] }, 15000).budget, 15000);
  assert.equal(preferencesFrom({ budget: ["custom"] }, null).budget, undefined);
  assert.equal(preferencesFrom({ budget: ["unknown"] }).budget, undefined);
  assert.equal(preferencesFrom({ budget: ["0"] }).budget, 0);
  const cheap = rankCareers({ ...OLD9, budget: ["0"] });
  const rich = rankCareers({ ...OLD9, budget: ["20000"] });
  assert.deepEqual(cheap, rich, "budget does not change career ranking");
  assert.equal(parseState({ budgetCustom: 5_000_000 }).budgetCustom, null, "out-of-range amount rejected");
});

test("simulators: 4 decisions each, one better option, bilingual, legacy results", () => {
  assert.equal(Object.keys(simulations).length, 6);
  for (const [id, sim] of Object.entries(simulations)) {
    assert.equal(sim.steps.length, 4, id);
    for (const st of sim.steps) {
      assert.equal(st.options.filter((o) => o.ok).length, 1, id + " one better option");
      for (const o of st.options) assert.ok(o.consequence.ru && o.consequence.kz && o.label.kz, id + " consequence");
      assert.ok(st.explain.ru && st.explain.kz && st.prompt.kz);
    }
  }
  assert.deepEqual(simResult({ score: 1, attempts: 2 }), { score: 1, max: 1, attempts: 2, rating: null, legacy: true });
  assert.equal(isSolved({ score: 3, max: 4, attempts: 1 }), true);
  assert.equal(isSolved({ score: 2, max: 4, attempts: 1 }), false);
  const s = parseState({ challenges: { it: { score: 3, max: 4, attempts: 1, rating: 9 }, finance: { score: 7, max: 4, attempts: 1 } } });
  assert.equal(s.challenges.it.rating, undefined, "invalid rating dropped");
  assert.equal(s.challenges.finance, undefined, "impossible score dropped");
});

test("simulator rating changes the interest score of recommendations", () => {
  const item = opportunities.find((o) => o.careers[0] === "it");
  const base = components(item, { prefs: {}, results: [], current: "it", answers: {} });
  assert.equal(base.interests, null);
  const liked = components(item, { prefs: {}, results: [], current: "it", answers: {}, ratings: { it: { rating: 5 } } });
  const disliked = components(item, { prefs: {}, results: [], current: "it", answers: {}, ratings: { it: { rating: 1 } } });
  assert.equal(liked.interests, 1);
  assert.equal(disliked.interests, 0);
});

test("statuses: 'could not reach' is self-reported and never hidden by reopening", () => {
  assert.ok(SELF.includes("failed") && ST.includes("failed"));
  let a = withStatus({}, "x", "opened", { auto: true });
  a = withStatus(a, "x", "failed");
  a = withStatus(a, "x", "opened", { auto: true });
  assert.equal(a.x.status, "failed");
  a = withStatus(a, "x", "sent");
  assert.equal(a.x.status, "sent");
});

test("opportunity statuses use the six categories", () => {
  const used = new Set(opportunities.map((o) => o.status));
  for (const s of used) assert.ok(["open", "consult", "recurring", "expected", "check", "closed"].includes(s), s);
  assert.equal(filterCatalog(opportunities, { status: "ongoing" }).length, filterCatalog(opportunities, {}).length, "old links fall back");
});

test("metric counts a sent appeal only after the test, once per participant", () => {
  const ev = (e, sid, at) => ({ e, sid, at });
  const s = summarize([
    ev("contact_sent_self_reported", "a", "2026-12-14T09:00:00Z"),
    ev("assessment_completed", "a", "2026-12-14T10:00:00Z"),
    ev("assessment_completed", "b", "2026-12-14T10:00:00Z"),
    ev("contact_sent_self_reported", "b", "2026-12-14T11:00:00Z"),
    ev("contact_sent_self_reported", "b", "2026-12-14T11:05:00Z"),
  ]);
  assert.equal(s.completedSessions, 2);
  assert.equal(s.sentSessions, 1);
  assert.equal(s.mainMetric, 0.5);
});

test("journey: next step follows the main path", () => {
  const base = parseState({});
  assert.equal(nextStep(base, "it", "ru").to, "/assessment");
  const done = { ...base, answers: OLD9, finished: true };
  assert.equal(nextStep(done, "it", "ru").to, "/professions/it");
  const sim = { ...done, challenges: { it: { score: 3, max: 4, attempts: 1 } } };
  assert.equal(nextStep(sim, "it", "kz").to, "/roadmap");
  const opened = { ...sim, actions: withStatus({}, "kstu-design", "opened", { auto: true }) };
  assert.equal(nextStep(opened, "it", "ru").to, "/opportunities/kstu-design");
  const sent = { ...sim, actions: withStatus({}, "kstu-design", "sent") };
  assert.equal(nextStep(sent, "it", "ru").key, "next");
});
