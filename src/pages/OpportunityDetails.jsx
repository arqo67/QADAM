import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Flag,
  ArrowLeft,
  ArrowRight,
  CalendarPlus,
  Check,
  CircleAlert,
  ClipboardList,
  Copy,
  ExternalLink,
  FileText,
  Info,
  Mail,
  MessageCircle,
  Navigation,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
  AtSign,
  Trash2,
} from "lucide-react";
import { useStore, SELF_STATUSES, statusRank } from "../state/store.jsx";
import { ot } from "../i18n/opps.js";
import { careerById } from "../data/careers.js";
import { orgOf, coordsOf, actuality } from "../lib/catalog.js";
import { APPEAL_GOALS, buildMessage, defaultGoal, formatPhone, mailLink, routeLinks, safeUrl, telLink, waLink } from "../lib/contact.js";
import { buildICS } from "../lib/ics.js";
import { download, track } from "../lib/analytics.js";
import { formatDate, formatDateTime, todayISO } from "../lib/time.js";
import { components, scoreOf, WEIGHTS } from "../lib/recommend.js";
import { interestLabels, questions, selectedOptions } from "../data/questions.js";
import { link } from "../config.js";
import CareerIcon from "../components/CareerIcon.jsx";
import NextStep from "../components/NextStep.jsx";
import { SaveButton, StatusBadge, audienceLabel, priceLabel } from "../components/OpportunityCard.jsx";

const ext = { target: "_blank", rel: "noopener noreferrer" };

export default function OpportunityDetails({ item }) {
  const { lang, state, current, hasDirection, markViewed } = useStore();
  const d = ot[lang];
  const loc = useLocation();
  const from = loc.state?.from;
  const back = typeof from === "string" && /^\/(saved|opportunities|progress|roadmap|assessment|future|$)/.test(from) ? from : "/opportunities";
  const qCareer = new URLSearchParams(loc.search).get("career");
  const career = item.careers.find((c) => c === qCareer) ?? (hasDirection && item.careers.includes(current) ? current : item.careers[0]);
  const org = orgOf(item);
  const coords = coordsOf(item);
  const a = actuality(item);

  useEffect(() => {
    markViewed(item.id);
    track("opportunity_viewed", { id: item.id });
  }, [item.id, markViewed]);

  const rows = [
    [d.organization, org.name[lang]],
    [d.address, org.address?.[lang] ?? d.unknown],
    [d.format, item.format ? d.formats[item.format] : d.unknown],
    [d.admission, [audienceLabel(item, lang), item.ageNote?.[lang]].filter(Boolean).join(" · ") || d.unknown],
    [d.price, priceLabel(item.price, lang) + (item.priceNote ? " · " + item.priceNote[lang] : "")],
    [d.date, item.date?.[lang] ?? d.unknown],
    item.lastHeld && [d.lastHeld, formatDate(item.lastHeld, lang)],
    [d.deadline, item.deadline ? formatDate(item.deadline, lang) : d.unknown],
    [d.duration, item.duration?.[lang] ?? d.unknown],
    [d.skills, item.skills?.[lang]],
  ].filter((r) => r && r[1]);

  return (
    <div className="wrap page op-details">
      <Link className="op-back" to={back}>
        <ArrowLeft size={17} />
        {back.startsWith("/saved") ? d.saved : d.browse}
      </Link>
      <div className="op-detail-layout">
        <article className="panel op-summary">
          <div className="op-card-top">
            <CareerIcon id={career} size={50} />
            <StatusBadge item={item} />
            <SaveButton item={item} />
          </div>
          <div className="op-kind">{d.types[item.type]}</div>
          <h1>{item.title[lang]}</h1>
          <p className="muted">{org.short[lang]}</p>
          <p>{item.summary[lang]}</p>
          <p>{item.details[lang]}</p>
          <p className={"v2-status-line st-" + a}>
            <Info size={17} aria-hidden="true" />
            {d.statusHint[a]}
            {item.statusNote ? ". " + item.statusNote[lang] : ""}
          </p>
          <div className="op-tags">
            {item.careers.map((c) => (
              <Link key={c} to={"/opportunities?career=" + c}>
                {careerById[c].name[lang]}
              </Link>
            ))}
          </div>
          <dl>
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd className={v === d.unknown ? "v2-unknown-dd" : ""}>{v}</dd>
              </div>
            ))}
          </dl>
          {coords ? (
            <div className="v2-route">
              <a className="btn small" href={routeLinks(coords).dgis} {...ext}>
                <Navigation size={16} />
                {d.route}
              </a>
              <a className="btn small" href={routeLinks(coords).osm} {...ext}>
                <Navigation size={16} />
                {d.routeOsm}
              </a>
            </div>
          ) : (
            <p className="v2-note">{d.mapUnavailable}</p>
          )}
          <div className="op-benefit">
            <h2>{d.why}</h2>
            <p>{item.benefit[lang]}</p>
            {hasDirection && item.careers.includes(current) && (
              <strong>
                {d.related} · {careerById[current].name[lang]}
              </strong>
            )}
          </div>
          {state.finished && <MatchExplain item={item} />}
          <div className="op-verification">
            <ShieldCheck size={20} />
            <div>
              <p>
                {d.checked}: {formatDate(item.verifiedAt, lang)} · {d.checkInfo}
              </p>
              <h2 className="v2-sources-title">{d.sources}</h2>
              <ul className="v2-sources">
                {item.sources.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} {...ext}>
                      {s.title}
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                    {s.date && <span> · {formatDate(s.date, lang)}</span>}
                  </li>
                ))}
              </ul>
              {link("feedbackForm") && (
                <a className="v2-report" href={link("feedbackForm")} {...ext}>
                  <Flag size={14} aria-hidden="true" />
                  {d.report}
                </a>
              )}
            </div>
          </div>
        </article>
        <aside className="op-side">
          <ContactPanel item={item} career={career} />
          <StatusPanel item={item} />
        </aside>
      </div>
    </div>
  );
}

const reasonText = {
  ru: {
    direction: "направление совпадает с твоим",
    interests: "соответствует твоим интересам",
    budget: "по цене укладывается в твой бюджет",
    format: "формат подходит",
    time: "подходит по времени",
    goal: "совпадает с твоей целью",
    unknownIntro: "Не учтено, потому что неизвестно: ",
    algo: "Это результат алгоритма по твоим ответам, а не точный прогноз.",
    title: "Совпадение с твоими ответами",
    params: { direction: "направление", interests: "интересы", budget: "бюджет", format: "формат", time: "время", goal: "цель" },
  },
  kz: {
    direction: "бағыты сенікімен сәйкес",
    interests: "қызығушылықтарыңа сай",
    budget: "бағасы бюджетіңе сыяды",
    format: "форматы сай келеді",
    time: "уақыты сай келеді",
    goal: "мақсатыңа сай",
    unknownIntro: "Белгісіз болғандықтан ескерілмеді: ",
    algo: "Бұл жауаптарың бойынша алгоритм нәтижесі, нақты болжам емес.",
    title: "Жауаптарыңмен сәйкестігі",
    params: { direction: "бағыт", interests: "қызығушылық", budget: "бюджет", format: "формат", time: "уақыт", goal: "мақсат" },
  },
};

export function useMatch(item) {
  const { prefs, results, current, state } = useStore();
  return useMemo(() => {
    const comp = components(item, { prefs, results, current, answers: state.answers, goal: state.goal, ratings: state.challenges });
    return { comp, ...scoreOf(comp) };
  }, [item, prefs, results, current, state.answers, state.goal, state.challenges]);
}

function MatchExplain({ item }) {
  const { lang, current, state } = useStore();
  const r = reasonText[lang];
  const { comp, score } = useMatch(item);
  const good = Object.keys(WEIGHTS).filter((k) => comp[k] !== null && comp[k] >= 0.6);
  const unknown = Object.keys(WEIGHTS).filter((k) => comp[k] === null);
  const labels = interestLabels(state.answers, current, lang);
  return (
    <div className="v2-match">
      <h2>
        <Sparkles size={18} aria-hidden="true" />
        {r.title}: {Math.round(score * 100)}%
      </h2>
      {good.length > 0 && <p>{good.map((k) => r[k]).join(", ")}.</p>}
      {comp.interests !== null && labels.length > 0 && <p className="muted">«{labels.slice(0, 2).join("», «")}»</p>}
      {unknown.length > 0 && (
        <p className="muted">
          {r.unknownIntro}
          {unknown.map((k) => r.params[k]).join(", ")}.
        </p>
      )}
      <small>{r.algo}</small>
    </div>
  );
}

/** The test answer about interests that best matches a direction (for the personal message). */
function interestFor(answers, career, lang) {
  const q = questions.find((x) => x.id === "interests");
  const best = selectedOptions(q, answers)
    .filter((o) => (o.points?.[career] ?? 0) >= 2)
    .sort((a, b) => (b.points[career] ?? 0) - (a.points[career] ?? 0))[0];
  return best?.label[lang] ?? null;
}

function ContactPanel({ item, career }) {
  const { lang, prefs, setStatus, state } = useStore();
  const d = ot[lang];
  const c = item.contacts ?? {};
  const closed = actuality(item) === "closed";
  const [goal, setGoal] = useState(defaultGoal(item.type));
  const [msgLang, setMsgLang] = useState(lang);
  const [dir, setDir] = useState(career);
  const [custom, setCustom] = useState(null);
  const [copy, setCopy] = useState(null);
  const area = useRef(null);
  const [personal, setPersonal] = useState(true);
  const interest = state.finished ? interestFor(state.answers, dir, msgLang) : null;
  const tried = (state.challenges[dir]?.rating ?? 0) >= 4;
  const canPersonal = Boolean(interest || tried);
  const generated = buildMessage({
    lang: msgLang,
    goal,
    grade: prefs.grade,
    careerName: careerById[dir].name[msgLang],
    title: item.title[msgLang],
    interest: personal ? interest : null,
    tried: personal && tried,
  });
  const text = custom ?? generated;
  const subject = ot[msgLang].emailSubject + ": " + item.title[msgLang];
  const website = item.website?.[lang];
  const registration = item.registration?.[lang];

  const opened = (channel) => () => {
    setStatus(item.id, "drafted", { auto: true });
    setStatus(item.id, "opened", { auto: true, channel });
  };

  async function doCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopy("ok");
      setStatus(item.id, "drafted", { auto: true });
    } catch {
      area.current?.select();
      setCopy("fail");
    }
  }

  const hasDirect = Boolean(registration || c.whatsapp?.length || c.emails?.length || c.phones?.length || c.telegram || c.instagram);

  return (
    <section className="panel op-contact" aria-labelledby="contact-h">
      <h2 id="contact-h">{d.contact}</h2>
      {safeUrl(website) && (
        <a className="op-site" href={website} {...ext}>
          {d.website}: {new URL(website).hostname.replace(/^www\./, "")}
          <ExternalLink size={16} />
        </a>
      )}
      {closed && <p className="v2-closed">{d.closed}</p>}
      {!hasDirect && <p className="v2-note">{d.noContact}</p>}
      {!closed && safeUrl(registration) && (
        <a className="btn primary" href={registration} {...ext} onClick={opened("form")}>
          <FileText size={18} />
          {d.registration}
          <ExternalLink size={16} />
        </a>
      )}
      {(item.extraLinks ?? []).map((l) => (
        <a key={l.url} className="op-site" href={l.url} {...ext}>
          {l.label[lang]}
          <ExternalLink size={16} />
        </a>
      ))}
      {hasDirect && (
        <>
          <div className="v2-contact-grid">
            <label>
              {d.goal}
              <select
                value={goal}
                onChange={(e) => {
                  setGoal(e.target.value);
                  setCustom(null);
                  setCopy(null);
                }}
              >
                {APPEAL_GOALS.map((g) => (
                  <option key={g} value={g}>
                    {d.goals[g]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {d.msgLang}
              <select
                value={msgLang}
                onChange={(e) => {
                  setMsgLang(e.target.value);
                  setCustom(null);
                  setCopy(null);
                }}
              >
                <option value="ru">Русский</option>
                <option value="kz">Қазақша</option>
              </select>
            </label>
            {item.careers.length > 1 && (
              <label>
                {d.category}
                <select
                  value={dir}
                  onChange={(e) => {
                    setDir(e.target.value);
                    setCustom(null);
                  }}
                >
                  {item.careers.map((x) => (
                    <option key={x} value={x}>
                      {careerById[x].name[lang]}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
          {canPersonal && (
            <label className="v2-check">
              <input
                type="checkbox"
                checked={personal}
                onChange={(e) => {
                  setPersonal(e.target.checked);
                  setCustom(null);
                }}
              />
              {d.personal}
            </label>
          )}
          <label>
            {d.review}
            <textarea
              ref={area}
              value={text}
              maxLength={1000}
              rows={7}
              lang={msgLang === "kz" ? "kk" : "ru"}
              onChange={(e) => {
                setCustom(e.target.value);
                setCopy(null);
              }}
            />
          </label>
          <p className="v2-note">{d.privacy}</p>
          <button type="button" className="btn" disabled={!text.trim()} onClick={doCopy}>
            {copy === "ok" ? <Check size={18} /> : <Copy size={18} />}
            {copy === "ok" ? d.copied : d.copy}
          </button>
          {copy === "fail" && <p role="status">{d.copyFail}</p>}
          {(c.whatsapp ?? []).map((p) => (
            <a key={p} className="btn primary" href={waLink(p, text)} {...ext} onClick={opened("whatsapp")}>
              <MessageCircle size={19} />
              {d.whatsapp} · {formatPhone(p)}
            </a>
          ))}
          {(c.emails ?? []).map((m) => (
            <a key={m} className="btn primary" href={mailLink(m, subject, text)} onClick={opened("email")}>
              <Mail size={18} />
              {d.email} · {m}
            </a>
          ))}
          {(c.phones ?? []).map((p) => (
            <a key={p} className="btn" href={telLink(p)} onClick={opened("phone")}>
              <Phone size={18} />
              {d.phone} · {formatPhone(p)}
            </a>
          ))}
          {c.phones?.length > 0 && <p className="v2-note">{d.phoneHint}</p>}
          {safeUrl(c.telegram) && (
            <a className="btn" href={c.telegram} {...ext} onClick={opened("telegram")}>
              <Send size={18} />
              {d.telegram}
            </a>
          )}
          {safeUrl(c.instagram) && (
            <a className="btn" href={c.instagram} {...ext} onClick={opened("instagram")}>
              <AtSign size={18} />
              {d.instagram}
            </a>
          )}
        </>
      )}
    </section>
  );
}

export function StatusPanel({ item, compact = false }) {
  const { lang, state, setStatus, patchAction, removeAction } = useStore();
  const d = ot[lang];
  const a = state.actions[item.id];
  const [confirm, setConfirm] = useState(false);
  const [note, setNote] = useState(a?.note ?? "");
  const [icsFail, setIcsFail] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      if ((a?.note ?? "") !== note) patchAction(item.id, { note });
    }, 400);
    return () => clearTimeout(t);
  }, [note, a?.note, item.id, patchAction]);

  function mark(s) {
    if (s === "sent" && (!a?.status || statusRank(a.status) < statusRank("sent")) && !confirm) {
      setConfirm(true);
      return;
    }
    setConfirm(false);
    setStatus(item.id, s);
  }

  function exportICS() {
    const ok = download(
      `qadam-${item.id}-${a.nextDate}.ics`,
      buildICS({
        uid: item.id + "-" + a.nextDate,
        date: a.nextDate,
        title: "QADAM: " + item.title[lang],
        description: [orgOf(item).short[lang], a.note].filter(Boolean).join("\n"),
        url: item.website?.[lang],
      }),
      "text/calendar;charset=utf-8",
    );
    setIcsFail(!ok);
  }

  const history = a?.history ?? [];
  return (
    <section className={"panel op-status v2-status-panel" + (compact ? " compact" : "")} aria-label={d.status}>
      {!compact && <h2>{d.status}</h2>}
      <p className="v2-current">
        {d.statusNow}: <b>{a?.status ? d.st[a.status] : d.statusNone}</b>
      </p>
      <div className="v2-self" role="group" aria-label={d.markAs}>
        <span>{d.markAs}:</span>
        {SELF_STATUSES.map((s) => (
          <button key={s} type="button" className="btn small" aria-pressed={a?.status === s} onClick={() => mark(s)}>
            {a?.status === s && <Check size={15} />}
            {d.st[s]}
          </button>
        ))}
      </div>
      {confirm && (
        <div className="v2-confirm" role="alertdialog" aria-label={d.st.sent}>
          <p>{d.confirmSend}</p>
          <button type="button" className="btn small primary" onClick={() => mark("sent")}>
            {d.st.sent}
          </button>
          <button type="button" className="btn small" onClick={() => setConfirm(false)}>
            {lang === "kz" ? "Болдырмау" : "Отмена"}
          </button>
        </div>
      )}
      <p className="v2-note">{d.selfNote}</p>
      {!compact && a?.status && statusRank(a.status) >= statusRank("sent") && (
        <NextStep skip={(st) => st.to === "/opportunities/" + item.id} />
      )}
      {history.length > 0 && (
        <ol className="v2-history">
          {[...history].reverse().map((h, i) => (
            <li key={i}>
              <b>{d.st[h.status]}</b> · {h.migrated ? d.stMigrated : formatDateTime(h.at, lang)} · {h.auto ? d.stAuto : d.stSelf}
            </li>
          ))}
        </ol>
      )}
      <label>
        {lang === "kz" ? "Жеке жазба" : "Личная заметка"}
        <textarea value={note} rows={3} maxLength={1000} onChange={(e) => setNote(e.target.value)} />
      </label>
      <div className="v2-next">
        <label>
          {lang === "kz" ? "Келесі әрекет күні" : "Дата следующего действия"}
          <input type="date" min={todayISO()} value={a?.nextDate ?? ""} onChange={(e) => patchAction(item.id, { nextDate: e.target.value || null })} />
        </label>
        {a?.nextDate && (
          <button type="button" className="btn small" onClick={exportICS}>
            <CalendarPlus size={16} />
            {lang === "kz" ? "Күнтізбеге қосу (.ics)" : "В календарь (.ics)"}
          </button>
        )}
      </div>
      {icsFail && (
        <p role="status" className="v2-note">
          <CircleAlert size={15} /> {lang === "kz" ? "Файлды жүктеу мүмкін болмады." : "Не удалось скачать файл."}
        </p>
      )}
      {!compact && (
        <Link className="v2-all-actions" to="/progress#actions">
          <ClipboardList size={16} />
          {lang === "kz" ? "Барлық әрекеттер" : "Все мои действия"}
          <ArrowRight size={16} />
        </Link>
      )}
      {compact && a && (
        <button
          type="button"
          className="btn small v2-danger"
          onClick={() => {
            if (window.confirm(lang === "kz" ? "Бұл жазба мен тарихын жою керек пе?" : "Удалить эту запись и её историю?")) removeAction(item.id);
          }}
        >
          <Trash2 size={15} />
          {d.remove}
        </button>
      )}
    </section>
  );
}
