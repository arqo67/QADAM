import { opportunities } from "../data/opportunities.js";
import { organizations } from "../data/organizations.js";
import { careers } from "../data/careers.js";
import { todayISO } from "./time.js";

export const orgOf = (o) => organizations[o.org];

/** Coordinates are taken only from the organisation's verified address. */
export const coordsOf = (o) => o.coords ?? orgOf(o)?.coords ?? null;

/** Deadline passed (Karaganda time). */
export const isExpired = (o, today = todayISO()) => Boolean(o.deadline && o.deadline < today);

/** Statuses that mean "you can act on it now". */
export const ACTIVE_STATUSES = ["open", "consult", "recurring"];

/** Actuality on today's date: open | consult | recurring | expected | check | closed. */
export function actuality(o, today = todayISO()) {
  if (isExpired(o, today)) return "closed";
  return o.status;
}
export const isActual = (o) => ACTIVE_STATUSES.includes(actuality(o));

export const AGES = ["12", "13", "14", "15", "16", "17", "18"];
export const GRADES = ["7", "8", "9", "10", "11", "12"];
export const BUDGETS = ["5000", "10000", "20000", "50000", "100000"];
export const FORMATS = ["online", "offline", "hybrid"];
export const ACTUALITY = ["actual", "open", "consult", "recurring", "expected", "check", "closed", "all"];
export const SORTS = ["relevance", "price", "deadline", "title"];
export const FILTER_KEYS = ["q", "career", "type", "format", "age", "grade", "budget", "free", "status"];

const inRange = (v, [a, b]) => v >= a && v <= b;
export const norm = (s) => String(s ?? "").toLowerCase().replaceAll("ё", "е").trim();

/**
 * Condition check for a single numeric filter.
 * Returns true (fits), false (does not fit) or null (organiser did not publish this condition).
 */
export function fitsAge(o, age) {
  if (!age) return true;
  if (!o.age) return null;
  const a = Number(age);
  return a >= 18 ? o.age[1] >= 18 : inRange(a, o.age);
}
export function fitsGrade(o, grade) {
  if (!grade) return true;
  if (!o.grade) return null;
  return inRange(Number(grade), o.grade);
}
export function fitsBudget(o, budget) {
  if (!budget) return true;
  if (o.price === null || o.price === undefined) return null;
  return o.price <= Number(budget);
}

/** Hybrid events fit both online and offline requests. */
export function fitsFormat(o, format) {
  if (!format) return true;
  if (!o.format) return null;
  return o.format === format || (o.format === "hybrid" && format !== "hybrid");
}

/** Which published conditions of an item are unknown for the active filters. */
export function unknownFor(o, f) {
  return [
    ["format", fitsFormat(o, f.format)],
    ["age", fitsAge(o, f.age)],
    ["grade", fitsGrade(o, f.grade)],
    ["price", fitsBudget(o, f.budget)],
  ]
    .filter(([, v]) => v === null)
    .map(([k]) => k);
}

function haystack(o) {
  const org = orgOf(o);
  const parts = [o.title, o.summary, o.details, o.benefit, o.skills, org?.name, org?.short, org?.address, o.date, o.duration];
  const words = parts.flatMap((p) => (p ? Object.values(p) : []));
  const cs = careers.filter((c) => o.careers.includes(c.id)).flatMap((c) => [c.name.ru, c.name.kz, c.profession.ru, c.profession.kz]);
  return norm([...words, ...cs, ...(o.keywords ?? []), o.careers.includes("it") ? "IT ИТ айти" : ""].join(" "));
}
const hayCache = new Map();
const hay = (o) => (hayCache.has(o.id) ? hayCache.get(o.id) : (hayCache.set(o.id, haystack(o)), hayCache.get(o.id)));

/**
 * Filters the catalog.
 * Unknown conditions (age, grade, price not published) are kept and flagged, unless strict=true:
 * the catalog has few published ages, and hiding them all would hide real options.
 */
export function filterCatalog(list, f, typeLabels) {
  const tokens = norm(f.q).split(/\s+/).filter(Boolean);
  // Unknown values (e.g. "ongoing" from an older saved link) fall back to the default view.
  const status = ACTUALITY.includes(f.status) ? f.status : "actual";
  return list.filter((o) => {
    if (f.career && !o.careers.includes(f.career)) return false;
    if (f.type && o.type !== f.type) return false;
    if (f.free === "1" && o.price !== 0) return false;
    const a = actuality(o);
    if (status === "actual" && a === "closed") return false;
    if (!["actual", "all"].includes(status) && a !== status) return false;
    for (const fit of [fitsFormat(o, f.format), fitsAge(o, f.age), fitsGrade(o, f.grade), fitsBudget(o, f.budget)]) {
      if (fit === false) return false;
      if (fit === null && f.strict === "1") return false;
    }
    if (!tokens.length) return true;
    const h = hay(o) + " " + norm(typeLabels?.ru?.[o.type]) + " " + norm(typeLabels?.kz?.[o.type]);
    return tokens.every((t) => h.includes(t));
  });
}

/** Text relevance (search) + actuality, used when there is no personal profile. */
function baseRelevance(o, f) {
  const a = actuality(o);
  let s = { open: 30, consult: 25, recurring: 25, expected: 12, check: 10, closed: 0 }[a] ?? 0;
  if (f.q) {
    const t = norm(o.title.ru + " " + o.title.kz);
    s += norm(f.q).split(/\s+/).filter((w) => w && t.includes(w)).length * 5;
  }
  return s;
}

export function sortCatalog(list, sort, lang, scoreOf) {
  const out = [...list];
  switch (sort) {
    case "price":
      return out.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    case "deadline":
      // Items with a published deadline first (nearest first); the rest keep actuality order.
      return out.sort((a, b) => (a.deadline ?? "9999").localeCompare(b.deadline ?? "9999") || baseRelevance(b, {}) - baseRelevance(a, {}));
    case "title":
      return out.sort((a, b) => a.title[lang].localeCompare(b.title[lang], lang === "kz" ? "kk" : "ru"));
    default:
      return out.sort((a, b) => (scoreOf ? scoreOf(b) - scoreOf(a) : 0) || baseRelevance(b, {}) - baseRelevance(a, {}));
  }
}

export function relevanceScorer(f, personal) {
  return (o) => baseRelevance(o, f) + (personal ? personal(o) : 0);
}

/** Counts per value of a field, computed over the catalog filtered by everything else. */
export function facetCounts(f, key, values, typeLabels, getter) {
  const rest = filterCatalog(opportunities, { ...f, [key]: "" }, typeLabels);
  return Object.fromEntries(values.map((v) => [v, rest.filter((o) => getter(o, v)).length]));
}

export const hasAnyContact = (o) => {
  const c = o.contacts ?? {};
  return Boolean(o.registration || c.phones?.length || c.whatsapp?.length || c.emails?.length || c.telegram || c.instagram || o.website);
};
