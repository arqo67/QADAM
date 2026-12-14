// Dates are compared in Karaganda local time (Asia/Almaty, UTC+5).
export const TZ = "Asia/Almaty";

/** YYYY-MM-DD for "today" in Karaganda. */
export function todayISO(now = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: TZ }).format(now);
}

export function addDaysISO(iso, days) {
  const d = new Date(iso + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function daysBetween(a, b) {
  return Math.round((new Date(b + "T12:00:00Z") - new Date(a + "T12:00:00Z")) / 864e5);
}

// Month names are spelled out here: browsers' ICU data often lacks Kazakh and prints "М12".
const MONTHS = {
  ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
  kz: ["қаңтар", "ақпан", "наурыз", "сәуір", "мамыр", "маусым", "шілде", "тамыз", "қыркүйек", "қазан", "қараша", "желтоқсан"],
};

function parts(y, m, d, lang) {
  const months = MONTHS[lang === "kz" ? "kz" : "ru"];
  return lang === "kz" ? `${y} ж. ${d} ${months[m - 1]}` : `${d} ${months[m - 1]} ${y}`;
}

/** Human date from YYYY-MM-DD. */
export function formatDate(iso, lang) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return "";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!m || m > 12 || !d) return "";
  return parts(y, m, d, lang);
}

/** Human date+time from an ISO timestamp, in Karaganda time. */
export function formatDateTime(ts, lang) {
  const dt = new Date(ts);
  if (Number.isNaN(dt.getTime())) return "";
  const local = new Intl.DateTimeFormat("sv-SE", {
    timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false,
  }).format(dt); // "2026-12-14 09:05"
  const [date, time] = local.split(" ");
  return `${formatDate(date, lang)}, ${time}`;
}

export const isISODate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
