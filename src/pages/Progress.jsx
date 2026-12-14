import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  ChartNoAxesColumn,
  ChevronRight,
  CircleCheck,
  ClipboardList,
  Download,
  Flag,
  LockKeyhole,
  RotateCcw,
  Route,
  Sparkles,
  Trash2,
  UserRoundPlus,
  CalendarClock,
} from "lucide-react";
import { useStore, STATUSES } from "../state/store.jsx";
import { common } from "../i18n/common.js";
import { ot } from "../i18n/opps.js";
import { careers, careerById } from "../data/careers.js";
import { opportunities, opportunityById } from "../data/opportunities.js";
import { buildRoadmap, roadmapProgress } from "../data/roadmap.js";
import { orgOf } from "../lib/catalog.js";
import { recommend } from "../lib/recommend.js";
import { formatDate } from "../lib/time.js";
import DeleteData from "../components/DeleteData.jsx";
import ConsultLink from "../components/ConsultLink.jsx";
import { simResult, isSolved } from "../data/simulations.js";
import { FACT_EVENTS, SELF_EVENTS, clearAnalytics, download, getAnalytics, newSession, subscribe, summarize, toCSV, toJSON } from "../lib/analytics.js";
import { StatusPanel } from "./OpportunityDetails.jsx";
import CareerIcon from "../components/CareerIcon.jsx";
import "../styles/progress.css";

const X = {
  ru: {
    next: "Твой следующий шаг",
    noTest: "Найди своё направление",
    noTestCopy: "Ответь на вопросы о любимых предметах, интересах и занятиях. Мы подберём три направления и предложим первые шаги.",
    pick: "Выбери задачу из рабочего дня специалиста и проверь, интересно ли тебе этим заниматься.",
    contact: "Задай вопрос организации",
    contactCopy: "Узнай условия участия. Перед отправкой ты сможешь изменить текст сообщения.",
    practice: "Попробовать профессию",
    keep: "Продолжай свой маршрут",
    work: "Перейти к шагу",
    ask: "Открыть контакты",
    pickMore: "Изучи другие профессии",
    explore: "Сравни свои впечатления от разных задач и выбери, чему хочешь научиться дальше.",
    assessment: "Результаты теста",
    noScores: "Здесь появятся три направления с пояснениями и оценкой совпадения с твоими интересами.",
    scores: "Показать результат",
    route: "Карьерный маршрут",
    noRoad: "Выбери направление или пройди тест, чтобы получить план действий.",
    road: "Открыть маршрут",
    done: "шагов пройдено",
    sim: "Решённые задачи",
    saved: "Сохранённые возможности",
    emptySim: "В симуляторе можно попробовать шесть профессий и узнать, как решаются рабочие задачи.",
    emptySave: "Нажми на закладку у интересной возможности, чтобы вернуться к ней позже.",
    reset: "Удалить все мои данные",
    confirm: "Удалить весь прогресс?",
    description:
      "Ответы, результаты, сохранённые возможности, история действий, заметки и задания будут удалены из этого браузера. Выбранный язык сохранится. Отменить удаление нельзя.",
    cancel: "Отмена",
    remove: "Удалить данные",
    attempts: "Попытки",
    solved: "Решено",
    again: "Повторить",
    skill: "Пройти тест",
    private: "Прогресс хранится в этом браузере. Регистрация не нужна.",
    recommended: "Рекомендованная профессия",
    matches: "Совпадение по интересам",
    allSaved: "Все сохранённые",
    actions: "Мои действия",
    actionsIntro: "История твоих шагов по каждой возможности. Первые три статуса ставятся автоматически, остальные — только тобой.",
    emptyActions: "Пока нет действий. Сохрани возможность или подготовь обращение — оно появится здесь.",
    filterAll: "Все",
    nextDate: "Следующее действие",
    unavailable: "Карточка удалена из каталога",
    open: "Открыть карточку",
    analytics: "Статистика этого браузера",
    analyticsIntro:
      "Анонимные события сохраняются только на этом устройстве и никуда не отправляются. Это не статистика всех пользователей QADAM — только сессии в этом браузере.",
    metric: "Главная метрика",
    metricText: "Доля сессий, где тест пройден и отправка обращения отмечена самим пользователем",
    target: "Цель — 60%",
    noData: "Пока нет данных: ни одна сессия в этом браузере не завершила тест.",
    sessions: "Сессий в этом браузере",
    facts: "Факты (фиксирует приложение)",
    self: "Самоотчёты (отмечает пользователь, не проверяются)",
    exportJSON: "Скачать JSON",
    exportCSV: "Скачать CSV",
    newSession: "Новая сессия тестирования",
    newSessionInfo: "Нужна, если на этом устройстве тест проходит другой ученик. Прогресс в приложении не меняется.",
    clear: "Очистить статистику",
    clearConfirm: "Удалить все события статистики из этого браузера?",
    newSessionDone: "Новая сессия начата.",
    events: {
      assessment_started: "Тест начат",
      assessment_completed: "Тест пройден",
      simulation_completed: "Задача симулятора решена",
      opportunity_viewed: "Карточка возможности открыта",
      opportunity_saved: "Возможность сохранена",
      contact_draft_created: "Обращение подготовлено",
      contact_opened: "Контакт открыт",
      roadmap_completed: "Маршрут пройден",
      contact_sent_self_reported: "Обращение отправлено",
      response_received_self_reported: "Получен ответ",
      participation_agreed_self_reported: "Участие согласовано",
      participation_completed_self_reported: "Участие завершено",
      contact_failed_self_reported: "Не удалось связаться",
    },
    count: "раз",
    unique: "уникальных",
  },
  kz: {
    next: "Келесі қадамың",
    noTest: "Өз бағытыңды тап",
    noTestCopy:
      "Сүйікті пәндерің, қызығушылықтарың және бос уақытта немен айналысатының туралы сұрақтарға жауап бер. Біз үш бағыт таңдап, алғашқы қадамдарды ұсынамыз.",
    pick: "Маманның күнделікті жұмысынан бір тапсырманы таңдап, бұл іс саған қызық па екенін байқап көр.",
    contact: "Ұйымға сұрақ қой",
    contactCopy: "Қатысу шарттарын біл. Хабарламаны жібермес бұрын мәтінін өзгерте аласың.",
    practice: "Мамандықты сынау",
    keep: "Жоспарыңды жалғастыр",
    work: "Қадамға өту",
    ask: "Байланыс деректері",
    pickMore: "Басқа мамандықтарды зертте",
    explore: "Түрлі тапсырмадан алған әсеріңді салыстырып, әрі қарай нені үйренгің келетінін таңда.",
    assessment: "Тест нәтижелері",
    noScores: "Мұнда қызығушылықтарыңа сәйкес келетін үш бағыт пен олардың түсіндірмесі және сәйкестік бағасы көрсетіледі.",
    scores: "Нәтижені көру",
    route: "Мансап жоспары",
    noRoad: "Іс-қимыл жоспарын алу үшін бағыт таңда немесе тесттен өт.",
    road: "Жоспарды ашу",
    done: "қадам орындалды",
    sim: "Орындалған тапсырмалар",
    saved: "Сақталған мүмкіндіктер",
    emptySim: "Симуляторда алты мамандықты сынап, жұмыс тапсырмаларының қалай орындалатынын біле аласың.",
    emptySave: "Қызықты мүмкіндікті кейін оңай табу үшін бетбелгіні бас.",
    reset: "Барлық деректерімді өшіру",
    confirm: "Барлық нәтижеңді өшіресің бе?",
    description:
      "Жауаптар, нәтижелер, сақталған мүмкіндіктер, әрекеттер тарихы, жазбалар мен тапсырмалар осы браузерден өшіріледі. Таңдалған тіл сақталады. Өшірген соң деректерді қалпына келтіре алмайсың.",
    cancel: "Бас тарту",
    remove: "Деректерді жою",
    attempts: "Талпыныстар",
    solved: "Орындалды",
    again: "Қайталау",
    skill: "Тесттен өту",
    private: "Нәтижелерің осы браузерде сақталады. Тіркелудің қажеті жоқ.",
    recommended: "Ұсынылған мамандық",
    matches: "Қызығушылығыңа сәйкестігі",
    allSaved: "Сақталғандардың бәрі",
    actions: "Менің әрекеттерім",
    actionsIntro: "Әр мүмкіндік бойынша қадамдарыңның тарихы. Алғашқы үш мәртебе автоматты түрде қойылады, қалғандарын тек өзің белгілейсің.",
    emptyActions: "Әзірге әрекет жоқ. Мүмкіндікті сақта немесе хабарлама дайында — ол осында пайда болады.",
    filterAll: "Барлығы",
    nextDate: "Келесі әрекет",
    unavailable: "Карточка каталогтан алынып тасталды",
    open: "Карточканы ашу",
    analytics: "Осы браузердің статистикасы",
    analyticsIntro:
      "Анонимді оқиғалар тек осы құрылғыда сақталады және ешқайда жіберілмейді. Бұл QADAM-ның барлық пайдаланушыларының статистикасы емес — тек осы браузердегі сессиялар.",
    metric: "Негізгі көрсеткіш",
    metricText: "Тест өткен және хабарлама жібергенін пайдаланушы өзі белгілеген сессиялардың үлесі",
    target: "Мақсат — 60%",
    noData: "Әзірге дерек жоқ: осы браузерде бірде-бір сессия тестті аяқтаған жоқ.",
    sessions: "Осы браузердегі сессиялар",
    facts: "Фактілер (қосымша тіркейді)",
    self: "Өзіндік есептер (пайдаланушы белгілейді, тексерілмейді)",
    exportJSON: "JSON жүктеу",
    exportCSV: "CSV жүктеу",
    newSession: "Жаңа тестілеу сессиясы",
    newSessionInfo: "Осы құрылғыда тестті басқа оқушы өтсе қажет. Қосымшадағы прогресс өзгермейді.",
    clear: "Статистиканы тазарту",
    clearConfirm: "Статистиканың барлық оқиғасын осы браузерден өшіру керек пе?",
    newSessionDone: "Жаңа сессия басталды.",
    events: {
      assessment_started: "Тест басталды",
      assessment_completed: "Тест аяқталды",
      simulation_completed: "Симулятор тапсырмасы шешілді",
      opportunity_viewed: "Мүмкіндік карточкасы ашылды",
      opportunity_saved: "Мүмкіндік сақталды",
      contact_draft_created: "Хабарлама дайындалды",
      contact_opened: "Байланыс ашылды",
      roadmap_completed: "Жоспар орындалды",
      contact_sent_self_reported: "Хабарлама жіберілді",
      response_received_self_reported: "Жауап алынды",
      participation_agreed_self_reported: "Қатысу келісілді",
      participation_completed_self_reported: "Қатысу аяқталды",
      contact_failed_self_reported: "Байланысу мүмкін болмады",
    },
    count: "рет",
    unique: "бірегей",
  },
};

export default function Progress() {
  const { lang, results, state, current, prefs, resetAll, storageFailed } = useStore();
  const l = common[lang];
  const e = X[lang];
  const dialog = useRef(null);
  const { hash } = useLocation();
  const saved = opportunities.filter((o) => state.saved.includes(o.id));
  const tried = careers.filter((c) => state.challenges[c.id]);
  const tasks = buildRoadmap(current, prefs, { state });
  const doneIds = state.tasks[current] ?? [];
  const prog = roadmapProgress(tasks, doneIds);
  const hasRoute = Boolean(state.finished || state.direction || doneIds.length);
  const toContact = useMemo(
    () =>
      recommend({ prefs, results, current, answers: state.answers, goal: state.goal, ratings: state.challenges }, undefined, 5).find(
        (r) => r.actual && !["sent", "replied", "agreed", "completed"].includes(state.actions[r.item.id]?.status),
      )?.item,
    [prefs, results, current, state.answers, state.goal, state.actions, state.challenges],
  );

  useEffect(() => {
    if (hash === "#actions") requestAnimationFrame(() => document.getElementById("actions")?.scrollIntoView({ block: "start" }));
  }, [hash]);

  const [title, text, label, to] = state.finished
    ? state.challenges[current]
      ? toContact
        ? [e.contact, toContact.title[lang], e.ask, "/opportunities/" + toContact.id + "?career=" + current]
        : prog.next
          ? [e.keep, prog.next.title[lang], e.work, "/roadmap"]
          : [e.pickMore, e.explore, l.professions, "/professions"]
      : [careerById[current].profession[lang], e.pick, e.practice, "/professions/" + current]
    : [e.noTest, e.noTestCopy, Object.keys(state.answers).length ? l.resume : l.test, "/assessment"];

  return (
    <div className="wrap page dashboard">
      <h1 className="page-title">{l.progress}</h1>
      {!storageFailed && (
        <p className="dash-note">
          <LockKeyhole size={16} />
          {e.private}
        </p>
      )}
      <section className="dash-next">
        <div>
          <span>
            <Flag size={17} />
            {e.next}
          </span>
          <h2>{title}</h2>
          <p>{text}</p>
        </div>
        <Link className="btn primary" to={to}>
          {label}
          <ArrowRight size={18} />
        </Link>
      </section>
      <ConsultLink />
      <div className="dashboard-grid">
        <section className="panel">
          <h2>
            <ChartNoAxesColumn />
            {e.assessment}
          </h2>
          {results.length > 0 ? (
            <div className="dash-results">
              <small>{e.recommended}</small>
              <h3>{careerById[results[0].id].profession[lang]}</h3>
              {results.slice(0, 3).map(({ id, score }) => (
                <div key={id}>
                  <span>
                    {careerById[id].name[lang]}
                    <b>{score}%</b>
                  </span>
                  <progress value={score} max={100} aria-label={careerById[id].name[lang] + " · " + e.matches} />
                </div>
              ))}
            </div>
          ) : (
            <p>{e.noScores}</p>
          )}
          <Link className="dash-link" to="/assessment">
            {state.finished ? e.scores : e.skill}
            <ArrowRight size={16} />
          </Link>
        </section>
        <section className="panel">
          <h2>
            <Route />
            {e.route}
          </h2>
          {hasRoute ? (
            <>
              <small>
                {prog.done} / {prog.total} {e.done} · {prog.percent}%
              </small>
              <h3>{careerById[current].name[lang]}</h3>
              <ul>
                {tasks.slice(0, 6).map((task) => {
                  const ok = task.auto || doneIds.includes(task.id);
                  return (
                    <li key={task.id} className={ok ? "finished" : ""}>
                      <span>{ok && <CircleCheck size={13} strokeWidth={3} />}</span>
                      {task.title[lang]}
                    </li>
                  );
                })}
              </ul>
            </>
          ) : (
            <p>{e.noRoad}</p>
          )}
          <Link className="dash-link" to="/roadmap">
            {e.road}
            <ArrowRight size={16} />
          </Link>
        </section>
        <section className="panel">
          <h2>
            <Sparkles />
            {e.sim}
            <small>
              {tried.filter((c) => isSolved(state.challenges[c.id])).length} / {careers.length}
            </small>
          </h2>
          {tried.length ? (
            tried.map((c) => {
              const ch = simResult(state.challenges[c.id]);
              return (
                <Link key={c.id} className="dash-item" to={"/professions/" + c.id}>
                  <CareerIcon id={c.id} size={40} />
                  <div>
                    {c.profession[lang]}
                    <small>
                      {e.attempts} · {ch.attempts} · {ch.score}/{ch.max}
                      {ch.rating ? " · " + ch.rating + "/5 ★" : ""}
                    </small>
                  </div>
                  {isSolved(state.challenges[c.id]) ? <CircleCheck color="var(--dark-green)" aria-label={e.solved} /> : <RotateCcw aria-label={e.again} size={18} />}
                </Link>
              );
            })
          ) : (
            <p>{e.emptySim}</p>
          )}
          <Link className="dash-link" to="/professions">
            {l.more}
            <ArrowRight size={16} />
          </Link>
        </section>
        <section className="panel">
          <h2>
            <Bookmark />
            {e.saved}
            <small>{saved.length}</small>
          </h2>
          {saved.length ? (
            saved.slice(0, 3).map((o) => (
              <Link key={o.id} className="dash-item" to={"/opportunities/" + o.id} state={{ from: "/progress" }}>
                <div>
                  {o.title[lang]}
                  <small>{orgOf(o).short[lang]}</small>
                </div>
                <ChevronRight size={18} />
              </Link>
            ))
          ) : (
            <p>{e.emptySave}</p>
          )}
          <Link className="dash-link" to="/saved">
            {e.allSaved}
            <ArrowRight size={16} />
          </Link>
        </section>
      </div>
      <MyActions />
      <Analytics />
      <DeleteData />
    </div>
  );
}

function lastAt(a) {
  return a.history?.length ? a.history[a.history.length - 1].at : "";
}

function MyActions() {
  const { lang, state, removeAction } = useStore();
  const e = X[lang];
  const d = ot[lang];
  const [filter, setFilter] = useState("");
  const entries = Object.entries(state.actions)
    .filter(([, a]) => a.status)
    .sort(([, a], [, b]) => lastAt(b).localeCompare(lastAt(a)));
  const counts = Object.fromEntries(STATUSES.map((s) => [s, entries.filter(([, a]) => a.status === s).length]));
  const shown = entries.filter(([, a]) => !filter || a.status === filter);

  return (
    <section className="panel v2-actions" id="actions" aria-labelledby="actions-h">
      <h2 id="actions-h">
        <ClipboardList />
        {e.actions}
        <small>{entries.length}</small>
      </h2>
      <p className="muted">{e.actionsIntro}</p>
      {entries.length === 0 ? (
        <p>{e.emptyActions}</p>
      ) : (
        <>
          <div className="v2-goals" role="group" aria-label={e.actions}>
            <button type="button" aria-pressed={!filter} onClick={() => setFilter("")}>
              {e.filterAll} · {entries.length}
            </button>
            {STATUSES.filter((s) => counts[s]).map((s) => (
              <button key={s} type="button" aria-pressed={filter === s} onClick={() => setFilter(s)}>
                {d.st[s]} · {counts[s]}
              </button>
            ))}
          </div>
          <ul className="v2-action-list">
            {shown.map(([id, a]) => {
              const o = opportunityById[id];
              if (!o)
                return (
                  <li key={id} className="v2-action">
                    <div className="v2-action-head">
                      <div>
                        <b>{e.unavailable}</b>
                        <small>
                          {id} · {d.st[a.status]}
                        </small>
                      </div>
                      <button type="button" className="btn small v2-danger" onClick={() => removeAction(id)}>
                        <Trash2 size={15} />
                        {d.remove}
                      </button>
                    </div>
                  </li>
                );
              return (
                <li key={id} className="v2-action">
                  <details>
                    <summary className="v2-action-head">
                      <CareerIcon id={o.careers[0]} size={38} />
                      <div>
                        <b>{o.title[lang]}</b>
                        <small>
                          {orgOf(o).short[lang]} · <span className={"v2-st st-" + a.status}>{d.st[a.status]}</span>
                          {a.nextDate && (
                            <>
                              {" "}
                              · <CalendarClock size={13} aria-hidden="true" /> {e.nextDate}: {formatDate(a.nextDate, lang)}
                            </>
                          )}
                        </small>
                      </div>
                      <ChevronRight size={18} className="v2-chevron" aria-hidden="true" />
                    </summary>
                    <Link className="dash-link" to={"/opportunities/" + id} state={{ from: "/progress" }}>
                      {e.open}
                      <ArrowUpRight size={16} />
                    </Link>
                    <StatusPanel item={o} compact />
                  </details>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

const useAnalytics = () => useSyncExternalStore(subscribe, getAnalytics, getAnalytics);

function Analytics() {
  const { lang } = useStore();
  const e = X[lang];
  const data = useAnalytics();
  const [, force] = useState(0);
  const [msg, setMsg] = useState("");
  const sum = summarize(data.events);
  const pct = (v) => Math.round(v * 100) + "%";

  return (
    <section className="panel v2-analytics" aria-labelledby="an-h">
      <h2 id="an-h">
        <ChartNoAxesColumn />
        {e.analytics}
      </h2>
      <p className="muted">{e.analyticsIntro}</p>
      <div className="v2-metric">
        <div>
          <small>{e.metric}</small>
          <b>{sum.mainMetric === null ? "—" : pct(sum.mainMetric)}</b>
          <span>{e.target}</span>
        </div>
        <p>
          {e.metricText}.{" "}
          {sum.mainMetric === null ? e.noData : `${sum.sentSessions} / ${sum.completedSessions}`}
        </p>
        {sum.mainMetric !== null && (
          <progress max={1} value={sum.mainMetric} aria-label={e.metric}>
            {pct(sum.mainMetric)}
          </progress>
        )}
      </div>
      <p>
        {e.sessions}: <b>{sum.sessions}</b>
      </p>
      <div className="v2-event-tables">
        {[
          [e.facts, FACT_EVENTS],
          [e.self, SELF_EVENTS],
        ].map(([title, list]) => (
          <table key={title}>
            <caption>{title}</caption>
            <tbody>
              {list.map((ev) => (
                <tr key={ev}>
                  <th scope="row">{e.events[ev]}</th>
                  <td>
                    {sum.counts[ev]} {e.count}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
      </div>
      <div className="v2-row-links">
        <button type="button" className="btn small" onClick={() => download("qadam-analytics.json", toJSON(), "application/json")} disabled={!data.events.length}>
          <Download size={16} />
          {e.exportJSON}
        </button>
        <button type="button" className="btn small" onClick={() => download("qadam-analytics.csv", toCSV(), "text/csv;charset=utf-8")} disabled={!data.events.length}>
          <Download size={16} />
          {e.exportCSV}
        </button>
        <button
          type="button"
          className="btn small"
          onClick={() => {
            newSession();
            setMsg(e.newSessionDone);
            force((x) => x + 1);
          }}
        >
          <UserRoundPlus size={16} />
          {e.newSession}
        </button>
        <button
          type="button"
          className="btn small v2-danger"
          disabled={!data.events.length}
          onClick={() => {
            if (window.confirm(e.clearConfirm)) clearAnalytics();
          }}
        >
          <Trash2 size={16} />
          {e.clear}
        </button>
      </div>
      <p className="v2-note">{e.newSessionInfo}</p>
      {msg && (
        <p role="status" className="v2-note">
          {msg}
        </p>
      )}
    </section>
  );
}
