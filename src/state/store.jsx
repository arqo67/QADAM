import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { preferencesFrom, rankCareers } from "../data/questions.js";
import { writeJSON, removeAllQadamKeys } from "../lib/storage.js";
import { KEY_V2, initialState, loadState, sanitizeAction, withStatus } from "./persist.js";
export { KEY_V1, KEY_V2, parseState, initialState } from "./persist.js";
import { track, clearAnalytics } from "../lib/analytics.js";


export { STATUSES, AUTO_STATUSES, SELF_STATUSES, statusRank } from "../lib/status.js";

const Ctx = createContext(null);

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("QADAM store is missing");
  return v;
}

export function StoreProvider({ children }) {
  const [{ state: initial }] = useState(loadState);
  const [state, setState] = useState(initial);
  const [storageFailed, setStorageFailed] = useState(false);
  const lang = state.lang;

  useEffect(() => {
    setStorageFailed(!writeJSON(KEY_V2, state));
  }, [state]);

  useEffect(() => {
    document.documentElement.lang = lang === "kz" ? "kk" : "ru";
  }, [lang]);

  // All changes go through commit(): it reads the latest state synchronously, so several
  // changes in one event (e.g. "drafted" then "opened") never overwrite each other.
  const stateRef = useRef(state);
  const commit = useCallback((fn) => {
    const cur = stateRef.current;
    const next = fn(cur);
    if (next !== cur) {
      stateRef.current = next;
      setState(next);
    }
    return next;
  }, []);

  const update = useCallback((patch) => commit((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) })), []);

  /** Reset the test and route, keep language, saved items and action history (user data). */
  const resetTest = useCallback(
    () => commit((s) => ({ ...s, answers: {}, step: 0, finished: false, direction: null, budgetCustom: null })),
    [],
  );
  /**
   * Delete everything stored by QADAM in this browser (explicit user action with confirmation):
   * progress, the v1 backup, catalog filters, local analytics. Only the interface language is kept.
   */
  const resetAll = useCallback(() => {
    removeAllQadamKeys();
    clearAnalytics();
    commit((s) => ({ ...initialState, lang: s.lang }));
  }, []);

  const setStatus = useCallback((id, status, opts = {}) => {
    const cur = stateRef.current;
    const actions = withStatus(cur.actions, id, status, opts);
    if (actions === cur.actions) return false;
    const next = { ...cur, actions, saved: cur.saved.includes(id) ? cur.saved : [...cur.saved, id] };
    commit(() => next);
    const ev = {
      saved: "opportunity_saved",
      drafted: "contact_draft_created",
      opened: "contact_opened",
      sent: "contact_sent_self_reported",
      replied: "response_received_self_reported",
      agreed: "participation_agreed_self_reported",
      failed: "contact_failed_self_reported",
      completed: "participation_completed_self_reported",
    }[status];
    if (ev) track(ev, { id, channel: opts.channel });
    return true;
  }, [commit]);

  const toggleSave = useCallback((id) => {
    const cur = stateRef.current;
    let next;
    if (cur.saved.includes(id)) {
      const a = cur.actions[id];
      const actions = { ...cur.actions };
      // Only an untouched bookmark disappears; real history (contacts, notes) stays.
      if (a && a.status === "saved" && !a.note && !a.nextDate) delete actions[id];
      next = { ...cur, saved: cur.saved.filter((x) => x !== id), actions };
    } else {
      next = { ...cur, saved: [...cur.saved, id], actions: withStatus(cur.actions, id, "saved", { auto: true }) };
      track("opportunity_saved", { id });
    }
    commit(() => next);
  }, [commit]);

  const patchAction = useCallback(
    (id, patch) =>
      commit((s) => {
        const prev = s.actions[id] ?? sanitizeAction({});
        return { ...s, actions: { ...s.actions, [id]: { ...prev, ...patch } } };
      }),
    [],
  );

  const removeAction = useCallback(
    (id) =>
      commit((s) => {
        const actions = { ...s.actions };
        delete actions[id];
        return { ...s, actions, saved: s.saved.filter((x) => x !== id) };
      }),
    [],
  );

  const markViewed = useCallback(
    (id) =>
      commit((s) => {
        if (s.actions[id]?.viewed) return s;
        const prev = s.actions[id] ?? sanitizeAction({});
        return { ...s, actions: { ...s.actions, [id]: { ...prev, viewed: true } } };
      }),
    [],
  );

  const toggleTask = useCallback(
    (career, taskId, done) =>
      commit((s) => {
        const list = s.tasks[career] ?? [];
        const has = list.includes(taskId);
        const want = done ?? !has;
        if (want === has) return s;
        return { ...s, tasks: { ...s.tasks, [career]: want ? [...list, taskId] : list.filter((x) => x !== taskId) } };
      }),
    [],
  );

  const prefs = useMemo(() => (state.finished ? preferencesFrom(state.answers, state.budgetCustom) : {}), [state.answers, state.finished, state.budgetCustom]);
  const results = useMemo(() => (state.finished ? rankCareers(state.answers) : []), [state.answers, state.finished]);
  const current = state.direction ?? results[0]?.id ?? "it";

  const value = useMemo(
    () => ({
      state,
      lang,
      update,
      resetTest,
      resetAll,
      setStatus,
      toggleSave,
      patchAction,
      removeAction,
      markViewed,
      toggleTask,
      prefs,
      results,
      current,
      hasDirection: Boolean(state.direction || state.finished),
      storageFailed,
    }),
    [state, lang, update, resetTest, resetAll, setStatus, toggleSave, patchAction, removeAction, markViewed, toggleTask, prefs, results, current, storageFailed],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

