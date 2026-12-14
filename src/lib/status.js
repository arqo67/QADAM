/**
 * Action statuses, in order. The first three are set automatically by the app,
 * the rest only by an explicit choice of the user (self-report).
 * Opening WhatsApp is "opened", never "sent"; a self-report is never a confirmation
 * by the organisation.
 *
 * "failed" (could not reach the organisation) sits right after "opened": opening the
 * contact again never hides it, and any later success ("sent" and up) replaces it.
 */
export const STATUSES = ["saved", "drafted", "opened", "failed", "sent", "replied", "agreed", "completed"];
export const AUTO_STATUSES = new Set(["saved", "drafted", "opened"]);
/** Self-reported statuses in the order they are offered to the user. */
export const SELF_STATUSES = ["sent", "replied", "agreed", "completed", "failed"];
export const statusRank = (s) => STATUSES.indexOf(s);
