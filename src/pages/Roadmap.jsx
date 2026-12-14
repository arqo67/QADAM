import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, ChevronDown, CircleCheck, Clock3, Info, Play, Target, Wrench, Flag, BadgeCheck } from "lucide-react";
import { useStore } from "../state/store.jsx";
import { careers, careerById } from "../data/careers.js";
import { buildRoadmap, roadmapProgress, PERIODS } from "../data/roadmap.js";
import { recommend } from "../lib/recommend.js";
import { track } from "../lib/analytics.js";
import CareerIcon from "../components/CareerIcon.jsx";
import "../styles/roadmap.css";

const P = {
  ru: {
    title: "Карьерный маршрут",
    intro: "План на сегодня, 7 и 30 дней. Открой шаг, чтобы увидеть, что сделать и какой будет результат.",
    example: "Это пример маршрута. Выбери направление или",
    test: "пройди тест",
    toPersonalize: " для персонального плана.",
    change: "Направление",
    progress: "Выполнено",
    complete: "Все шаги пройдены!",
    continue: "Продолжить",
    skills: "Навыки для развития",
    subjects: "Школьные предметы",
    periods: { today: "Сегодня", week: "7 дней", month: "30 дней" },
    done: "Шаг выполнен",
    autoDone: "Отмечено автоматически по твоим действиям",
    mark: "Отметить как выполненное",
    unmark: "Снять отметку о выполнении",
    result: "Ожидаемый результат",
    time: "Время",
    storage: "Прогресс сохраняется в этом браузере.",
    dashboard: "Мой путь",
    hours: (h) => `До ${h} ч в неделю`,
    noForce: "Шаги можно выполнять в своём темпе. Если организация не ответила — это не провал: выбери другой шаг.",
  },
  kz: {
    title: "Кәсіби жоспарың",
    intro: "Бүгінге, 7 және 30 күнге арналған жоспар. Не істеу керегін және нәтижесін көру үшін қадамды аш.",
    example: "Бұл үлгі жоспар. Жеке жоспар алу үшін бағыт таңда немесе",
    test: "тесттен өт",
    toPersonalize: ".",
    change: "Бағыт",
    progress: "Орындалды",
    complete: "Барлық қадам орындалды!",
    continue: "Жалғастыру",
    skills: "Дамытатын дағдылар",
    subjects: "Мектеп пәндері",
    periods: { today: "Бүгін", week: "7 күн", month: "30 күн" },
    done: "Қадам орындалды",
    autoDone: "Әрекеттерің бойынша автоматты түрде белгіленді",
    mark: "Орындалды деп белгілеу",
    unmark: "Орындалды деген белгіні алып тастау",
    result: "Күтілетін нәтиже",
    time: "Уақыты",
    storage: "Жетістіктерің осы браузерде сақталады.",
    dashboard: "Менің жолым",
    hours: (h) => `Аптасына ${h} сағатқа дейін`,
    noForce: "Қадамдарды өз қарқыныңмен орында. Ұйым жауап бермесе — бұл сәтсіздік емес: басқа қадамды таңда.",
  },
};

export default function Roadmap() {
  const { lang, state, current, update } = useStore();
  const t = P[lang];
  const example = !state.finished && !state.direction;
  return (
    <section className="wrap page road-page">
      <header className="road-heading">
        <div>
          <h1 className="page-title">{t.title}</h1>
          <p>
            {example ? (
              <>
                {t.example} <Link to="/assessment">{t.test}</Link>
                {t.toPersonalize}
              </>
            ) : (
              t.intro
            )}
          </p>
        </div>
        <label className="road-select">
          {t.change}
          <span>
            <select value={current} onChange={(e) => update({ direction: e.target.value })}>
              {careers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name[lang]}
                </option>
              ))}
            </select>
            <ChevronDown size={18} />
          </span>
        </label>
      </header>
      <Plan key={current} />
    </section>
  );
}

function Plan() {
  const { lang, current, state, prefs, results, toggleTask } = useStore();
  const t = P[lang];
  const c = careerById[current];
  const pick = useMemo(
    () => recommend({ prefs, results, current, answers: state.answers, goal: state.goal, ratings: state.challenges }, undefined, 5).find((r) => r.actual && r.item.careers.includes(current))?.item,
    [prefs, results, current, state.answers, state.goal, state.challenges],
  );
  const tasks = buildRoadmap(current, prefs, { state, pick });
  const doneIds = state.tasks[current] ?? [];
  const { done, total, percent, next } = roadmapProgress(tasks, doneIds);
  const [open, setOpen] = useState(next?.id);
  const listRef = useRef(null);
  const wasComplete = useRef(percent === 100);

  useEffect(() => {
    if (percent === 100 && !wasComplete.current) track("roadmap_completed", { career: current });
    wasComplete.current = percent === 100;
  }, [percent, current]);

  function goNext() {
    if (!next) return;
    setOpen(next.id);
    requestAnimationFrame(() => {
      const el = document.getElementById("step-" + next.id);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el?.scrollIntoView({ block: "center", behavior: reduce ? "instant" : "smooth" });
      el?.querySelector("h2 button")?.focus({ preventScroll: true });
    });
  }

  function set(id, checked) {
    toggleTask(current, id, checked);
    if (checked && id === open) setOpen(tasks.find((x) => x.id !== id && !(x.auto || doneIds.includes(x.id)))?.id);
  }

  return (
    <div className="road-grid">
      <aside className="panel road-card">
        <div className="road-role">
          <CareerIcon id={current} />
          <div>
            {prefs.hours && (
              <span>
                <Clock3 size={14} />
                {t.hours(prefs.hours)}
              </span>
            )}
            <h2>{c.profession[lang]}</h2>
          </div>
        </div>
        <div className="road-progress" aria-live="polite">
          <div>
            {next ? t.progress : t.complete}{" "}
            <b>
              {done} / {total} · {percent}%
            </b>
          </div>
          <progress aria-label={t.progress} max={total} value={done}>
            {percent}%
          </progress>
        </div>
        {next && (
          <button type="button" className="btn primary" onClick={goNext}>
            <Play size={17} />
            {t.continue}: {next.title[lang]}
          </button>
        )}
        <div className="road-learn">
          <div>
            <h3>
              <Target size={18} />
              {t.skills}
            </h3>
            <ul>
              {c.skills.map((s) => (
                <li key={s.ru}>{s[lang]}</li>
              ))}
            </ul>
          </div>
          <div>
            <h3>
              <BookOpen size={18} />
              {t.subjects}
            </h3>
            <p>{c.subjects.map((s) => s[lang]).join(" · ")}</p>
          </div>
        </div>
        <div className="road-save">
          <small>{t.storage}</small>
          <small>{t.noForce}</small>
          <Link to="/progress" className="road-dashboard">
            {t.dashboard}
            <ArrowRight size={16} />
          </Link>
        </div>
      </aside>
      <div ref={listRef}>
        {PERIODS.map((period) => (
          <section key={period} className="v2-period" aria-labelledby={"period-" + period}>
            <h2 id={"period-" + period} className="v2-period-title">
              {t.periods[period]}
            </h2>
            <ol className="road-list">
              {tasks
                .filter((x) => x.period === period)
                .map((task) => {
                  const isDone = task.auto || doneIds.includes(task.id);
                  const isOpen = open === task.id;
                  const detailId = "detail-" + task.id;
                  return (
                    <li key={task.id} id={"step-" + task.id} className={isDone ? "done" : next?.id === task.id ? "next" : ""}>
                      <span className="road-point" aria-hidden="true">
                        {isDone ? <CircleCheck size={20} /> : task.id === "m-review" ? <Flag size={17} /> : tasks.indexOf(task) + 1}
                      </span>
                      <article className="panel road-step">
                        <div className="road-control">
                          <label className="road-check">
                            <input
                              type="checkbox"
                              checked={isDone}
                              disabled={task.auto}
                              aria-label={(isDone ? t.unmark : t.mark) + " — " + task.title[lang]}
                              onChange={(e) => set(task.id, e.target.checked)}
                            />
                            <span aria-hidden="true">{isDone && <CircleCheck size={16} strokeWidth={3} />}</span>
                          </label>
                          <h2>
                            <button type="button" aria-expanded={isOpen} aria-controls={detailId} onClick={() => setOpen(isOpen ? undefined : task.id)}>
                              <span>
                                <small>
                                  {t.periods[period]} · {task.time[lang]}
                                  {isDone && " · " + t.done}
                                </small>
                                {task.title[lang]}
                              </span>
                              <ChevronDown aria-hidden="true" size={20} />
                            </button>
                          </h2>
                        </div>
                        <div className="road-detail" id={detailId} hidden={!isOpen}>
                          <p>{task.detail[lang]}</p>
                          <p className="v2-result">
                            <BadgeCheck size={17} aria-hidden="true" />
                            <span>
                              <b>{t.result}:</b> {task.result[lang]}
                            </span>
                          </p>
                          {task.hint && (
                            <p className="road-hint">
                              <Info size={17} />
                              {task.hint[lang]}
                            </p>
                          )}
                          {task.auto && (
                            <p className="v2-note">
                              <Wrench size={14} aria-hidden="true" /> {t.autoDone}
                            </p>
                          )}
                          {task.action && (
                            <Link className="btn small" to={task.action.to}>
                              {task.action.label[lang]}
                              <ArrowRight size={16} />
                            </Link>
                          )}
                        </div>
                      </article>
                    </li>
                  );
                })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}
