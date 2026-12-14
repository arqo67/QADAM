// App-wide helpers that are not tied to one page:
//  * ExternalGuard  — warns before leaving QADAM for an external site;
//  * OutcomePrompt  — after the user comes back from WhatsApp/e-mail/a form, asks what happened;
//  * NetworkNotice  — tells the user when the device is offline and what still works.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CircleCheck, ExternalLink, WifiOff, X } from "lucide-react";
import { useStore } from "../state/store.jsx";
import { opportunityById } from "../data/opportunities.js";

const G = {
  ru: {
    extTitle: "Переход на внешний ресурс",
    extText: (host) => `Сейчас откроется ${host}. Это не сайт QADAM: у него свои правила обработки данных.`,
    extWa: "Откроется WhatsApp с готовым текстом. Сообщение отправляешь только ты сам — QADAM ничего не отправляет.",
    extForm: "Не вводи в формы больше данных, чем просит организация. Если ты младше 18 лет, покажи форму родителям.",
    extSkip: "Больше не спрашивать до закрытия вкладки",
    go: "Перейти",
    cancel: "Отмена",
    askTitle: "Что получилось с обращением?",
    askText: (t) => `Ты открывал(а) контакт: «${t}». Отметь результат — он сохранится в «Моих действиях».`,
    sent: "Я отправил(а) обращение",
    replied: "Получил(а) ответ",
    agreed: "Я записался(-ась)",
    completed: "Принял(а) участие",
    failed: "Не удалось связаться",
    later: "Спросить позже",
    selfNote: "Это твоя отметка, а не подтверждение от организации.",
    saved: "Отмечено",
    failedTip: "Попробуй другой канал связи или обратись в другую организацию.",
    open: "Открыть карточку",
    offline: "Нет подключения к интернету. Тест, симуляторы, маршрут и сохранённое работают; карта и внешние ссылки откроются, когда сеть вернётся.",
    online: "Подключение восстановлено.",
  },
  kz: {
    extTitle: "Сыртқы ресурсқа өту",
    extText: (host) => `Қазір ${host} ашылады. Бұл QADAM сайты емес: оның деректерді өңдеудің өз ережелері бар.`,
    extWa: "WhatsApp дайын мәтінмен ашылады. Хабарламаны тек өзің жібересің — QADAM ештеңе жібермейді.",
    extForm: "Формаларға ұйым сұрағаннан артық дерек енгізбе. 18 жасқа толмасаң, форманы ата-анаңа көрсет.",
    extSkip: "Бетті жапқанға дейін қайта сұрамау",
    go: "Өту",
    cancel: "Бас тарту",
    askTitle: "Хабарламаң не болды?",
    askText: (t) => `Сен мына байланысты ашқансың: «${t}». Нәтижесін белгіле — ол «Менің әрекеттерімде» сақталады.`,
    sent: "Хабарламаны жібердім",
    replied: "Жауап алдым",
    agreed: "Жазылдым",
    completed: "Қатыстым",
    failed: "Байланысу мүмкін болмады",
    later: "Кейін сұрау",
    selfNote: "Бұл — сенің белгің, ұйымның растауы емес.",
    saved: "Белгіленді",
    failedTip: "Басқа байланыс арнасын немесе басқа ұйымды байқап көр.",
    open: "Карточканы ашу",
    offline: "Интернет жоқ. Тест, симуляторлар, жоспар және сақталғандар жұмыс істейді; карта мен сыртқы сілтемелер желі қосылғанда ашылады.",
    online: "Байланыс қалпына келді.",
  },
};

const SKIP_KEY = "qadam.extSkip";

function externalTarget(a) {
  const href = a.getAttribute("href");
  if (!href || a.hasAttribute("data-no-guard")) return null;
  let url;
  try {
    url = new URL(href, location.href);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(url.protocol) || url.origin === location.origin) return null;
  return url;
}

export function ExternalGuard() {
  const { lang } = useStore();
  const t = G[lang];
  const [pending, setPending] = useState(null);
  const [skip, setSkip] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function onClick(e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.("a[href]");
      if (!a) return;
      if (a.dataset.guardPass) {
        delete a.dataset.guardPass;
        return;
      }
      const url = externalTarget(a);
      if (!url) return;
      try {
        if (sessionStorage.getItem(SKIP_KEY) === "1") return;
      } catch {
        /* storage blocked: keep asking */
      }
      e.preventDefault();
      e.stopPropagation();
      setSkip(false);
      setPending({ a, host: url.hostname.replace(/^www\./, ""), wa: url.hostname === "wa.me", form: /forms|docs\.google|forms\.gle/.test(url.hostname) });
    }
    // Capture phase: runs before React's own click handlers, so a cancelled link changes nothing.
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (pending && ref.current && !ref.current.open) ref.current.showModal?.();
  }, [pending]);

  if (!pending) return null;
  const close = () => {
    ref.current?.close?.();
    setPending(null);
  };
  return (
    <dialog className="v2-modal panel" ref={ref} aria-labelledby="ext-title" onClose={() => setPending(null)} onCancel={close}>
      <h2 id="ext-title">
        <ExternalLink size={20} aria-hidden="true" /> {t.extTitle}
      </h2>
      <p>{t.extText(pending.host)}</p>
      {pending.wa && <p>{t.extWa}</p>}
      {pending.form && <p>{t.extForm}</p>}
      <label className="v2-check">
        <input type="checkbox" checked={skip} onChange={(e) => setSkip(e.target.checked)} />
        {t.extSkip}
      </label>
      <div className="v2-modal-actions">
        <button type="button" className="btn" onClick={close}>
          {t.cancel}
        </button>
        <button
          type="button"
          className="btn primary"
          autoFocus
          onClick={() => {
            if (skip)
              try {
                sessionStorage.setItem(SKIP_KEY, "1");
              } catch {
                /* ignore */
              }
            const a = pending.a;
            close();
            // Re-run the original click: React handlers (status "opened") and the navigation happen now.
            a.dataset.guardPass = "1";
            a.click();
          }}
        >
          {t.go}
          <ExternalLink size={16} />
        </button>
      </div>
    </dialog>
  );
}

const OUTCOMES = ["sent", "replied", "agreed", "completed", "failed"];

/** The most recent opportunity whose contact was opened and whose outcome was not asked since. */
export function pendingOutcome(state, minAgeMs = 0, now = Date.now()) {
  let best = null;
  for (const [id, a] of Object.entries(state.actions)) {
    if (a.status !== "opened" || !opportunityById[id]) continue;
    const last = [...a.history].reverse().find((h) => h.status === "opened");
    if (!last) continue;
    const at = Date.parse(last.at);
    if (now - at < minAgeMs) continue;
    const asked = state.outcomeAsked[id];
    if (asked && Date.parse(asked) >= at) continue;
    if (!best || at > best.at) best = { id, at };
  }
  return best?.id ?? null;
}

export function OutcomePrompt() {
  const { lang, state, setStatus, update } = useStore();
  const t = G[lang];
  const [active, setActive] = useState(() => pendingOutcome(state, 15000));
  const [done, setDone] = useState(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    // The user left for WhatsApp / mail / a form and came back to this tab.
    let hiddenAt = 0;
    const onVis = () => {
      if (document.visibilityState === "hidden") hiddenAt = Date.now();
      else if (hiddenAt) setActive((cur) => cur ?? pendingOutcome(stateRef.current));
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useEffect(() => {
    if (!done) return;
    const tm = setTimeout(() => {
      setDone(null);
      setActive(null);
    }, done === "failed" ? 6000 : 3500);
    return () => clearTimeout(tm);
  }, [done]);

  if (!active) return null;
  const item = opportunityById[active];
  if (!item) return null;
  const asked = () => update((s) => ({ outcomeAsked: { ...s.outcomeAsked, [active]: new Date().toISOString() } }));

  return (
    <aside className="v2-outcome panel" role="dialog" aria-labelledby="outcome-title" aria-live="polite">
      {done ? (
        <p className="v2-outcome-done">
          <CircleCheck size={20} aria-hidden="true" />
          <span>
            <b>
              {t.saved}: {t[done]}.
            </b>{" "}
            {done === "failed" ? t.failedTip : t.selfNote}
          </span>
        </p>
      ) : (
        <>
          <div className="v2-outcome-head">
            <h2 id="outcome-title">{t.askTitle}</h2>
            <button
              type="button"
              className="v2-icon-btn"
              aria-label={t.later}
              onClick={() => {
                asked();
                setActive(null);
              }}
            >
              <X size={18} />
            </button>
          </div>
          <p>{t.askText(item.title[lang])}</p>
          <div className="v2-outcome-actions">
            {OUTCOMES.map((s) => (
              <button
                key={s}
                type="button"
                className={"btn small" + (s === "sent" ? " primary" : "")}
                onClick={() => {
                  setStatus(active, s);
                  asked();
                  setDone(s);
                }}
              >
                {t[s]}
              </button>
            ))}
          </div>
          <p className="v2-note">
            {t.selfNote}{" "}
            <Link to={"/opportunities/" + active} onClick={() => setActive(null)}>
              {t.open}
            </Link>
          </p>
        </>
      )}
    </aside>
  );
}

export function NetworkNotice() {
  const { lang } = useStore();
  const [online, setOnline] = useState(() => navigator.onLine !== false);
  const [back, setBack] = useState(false);
  useEffect(() => {
    const on = () => {
      setOnline(true);
      setBack(true);
    };
    const off = () => {
      setOnline(false);
      setBack(false);
    };
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  useEffect(() => {
    if (!back) return;
    const tm = setTimeout(() => setBack(false), 3000);
    return () => clearTimeout(tm);
  }, [back]);
  if (online && !back) return null;
  return (
    <p className={"v2-network" + (online ? " is-online" : "")} role="status">
      {!online && <WifiOff size={17} aria-hidden="true" />}
      {online ? G[lang].online : G[lang].offline}
    </p>
  );
}
