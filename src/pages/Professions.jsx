import { useMemo, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BadgeCheck, Clock3, Compass, Info, MapPinned, RotateCcw, Route, Scale, Telescope, Target, X, CircleCheck } from "lucide-react";
import { useStore } from "../state/store.jsx";
import { careers, careerById } from "../data/careers.js";
import { simulations, simResult, isSolved } from "../data/simulations.js";
import { recommend } from "../lib/recommend.js";
import { track } from "../lib/analytics.js";
import CareerIcon from "../components/CareerIcon.jsx";
import "../styles/professions.css";

const b = {
  ru: {
    title: "Попробуй профессию",
    intro: "Выбери роль и реши короткую рабочую задачу. После каждого решения ты получишь разбор.",
    solved: "Решено",
    all: "Все профессии",
    open: "Начать задачу",
    again: "Пройти ещё раз",
    minutes: "5–7 мин",
    decide: "Подтвердить решение",
    success: "Отличное решение!",
    error: "Давай разберёмся",
    answer: "Верный ответ",
    score: "Результат",
    tryAgain: "Попробовать ещё раз",
    continue: "Следующий шаг",
    opportunities: "Возможности в Караганде",
    map: "Продолжить мой путь",
    a: "А",
    b: "Б",
    c: "В",
    signUp: "Записаться",
    details: "Подробнее",
    event: "Мастер-класс",
    date: "Сб, 12:00",
    venue: "Зал № 3",
    recommendations: "По результатам теста",
    compare: "Сравнить профессии",
    future: "Путь в Караганде",
    duties: "Чем занимается",
    education: "Образование",
    stepOf: (i, n) => `Решение ${i} из ${n}`,
    nextDecision: "Следующее решение",
    showResult: "Посмотреть итог",
    consequence: "Что произошло",
    why: "Разбор",
    summary: "Итог симуляции",
    correct: (x, y) => `Удачных решений: ${x} из ${y}`,
    great: "Отличная работа! Ты рассуждал(а) как специалист в этой сфере.",
    good: "Хороший старт! Пара решений сработала не так, как ожидалось, — это нормально для первой попытки.",
    low: "Первая попытка — это проба, а не экзамен. Ошибки показывают, что стоит потренировать, и не говорят о том, подходит ли тебе профессия.",
    rateQ: "Насколько тебе понравилось заниматься этой работой?",
    rateHint: "1 — совсем не понравилось, 5 — очень понравилось. Оценка учитывается при подборе возможностей.",
    rated: (r) => `Твоя оценка: ${r} из 5. Сохранено.`,
    rate: (r) => `${r} из 5`,
    nextTitle: "Что дальше",
    lowInterest: "Не зацепило — тоже полезный результат. Попробуй другое направление.",
    another: "Попробовать другую профессию",
    best: (x, y) => `Лучший результат: ${x} / ${y}`,
    interest: (r) => `Интерес: ${r}/5`,
    oldVersion: "Пройдено в прошлой версии — теперь 4 шага",
    steps: "4 решения",
  },
  kz: {
    title: "Мамандықты сынап көр",
    intro: "Өзіңе ұнайтын рөлді таңдап, шағын жұмыс тапсырмасын орында. Әр шешімнен кейін түсіндірмесін оқи аласың.",
    solved: "Орындалды",
    all: "Барлық мамандықтар",
    open: "Тапсырманы бастау",
    again: "Қайта өту",
    minutes: "5–7 мин",
    decide: "Шешімді растау",
    success: "Тамаша шешім!",
    error: "Бірге талдап көрейік",
    answer: "Дұрыс жауап",
    score: "Нәтиже",
    tryAgain: "Қайталап көру",
    continue: "Келесі қадам",
    opportunities: "Қарағандыдағы мүмкіндіктер",
    map: "Жолымды жалғастыру",
    a: "А",
    b: "Ә",
    c: "Б",
    signUp: "Жазылу",
    details: "Толығырақ",
    event: "Шеберлік сабағы",
    date: "Сб, 12:00",
    venue: "№ 3 зал",
    recommendations: "Тест нәтижесі бойынша",
    compare: "Мамандықтарды салыстыру",
    future: "Қарағандыдағы жол",
    duties: "Немен айналысады",
    education: "Білім",
    stepOf: (i, n) => `${n} шешімнің ${i}-сі`,
    nextDecision: "Келесі шешім",
    showResult: "Қорытындыны көру",
    consequence: "Не болды",
    why: "Талдау",
    summary: "Симуляция қорытындысы",
    correct: (x, y) => `Сәтті шешімдер: ${y}-ден ${x}`,
    great: "Тамаша жұмыс! Сен осы саланың маманы сияқты ойладың.",
    good: "Жақсы бастама! Бірнеше шешім күткендей болмады — бұл алғашқы әрекет үшін қалыпты жағдай.",
    low: "Алғашқы әрекет — емтихан емес, сынама. Қателер нені жаттықтыру керегін көрсетеді, мамандықтың саған сай-сай еместігін емес.",
    rateQ: "Бұл жұмыспен айналысу саған қаншалықты ұнады?",
    rateHint: "1 — мүлдем ұнамады, 5 — қатты ұнады. Баға мүмкіндіктерді іріктегенде ескеріледі.",
    rated: (r) => `Бағаң: 5-тен ${r}. Сақталды.`,
    rate: (r) => `5-тен ${r}`,
    nextTitle: "Әрі қарай не істеу керек",
    lowInterest: "Ұнамаса да — пайдалы нәтиже. Басқа бағытты байқап көр.",
    another: "Басқа мамандықты байқап көру",
    best: (x, y) => `Ең жақсы нәтиже: ${x} / ${y}`,
    interest: (r) => `Қызығушылық: ${r}/5`,
    oldVersion: "Алдыңғы нұсқада өтілген — енді 4 қадам",
    steps: "4 шешім",
  },
};

export default function Professions() {
  const { id } = useParams();
  if (!id) return <List />;
  if (!careerById[id]) return <Navigate to="/professions" replace />;
  return <Simulator key={id} id={id} />;
}

function List() {
  const { lang, state, results } = useStore();
  const t = b[lang];
  const top = results[0]?.id;
  const solved = careers.filter(({ id }) => isSolved(state.challenges[id])).length;
  return (
    <section className="wrap page sim-page">
      <header className="sim-heading">
        <div>
          <h1 className="page-title">{t.title}</h1>
          <p className="sim-description">{t.intro}</p>
        </div>
        <div className="sim-progress">
          <span>
            {t.solved}{" "}
            <b>
              {solved} / {careers.length}
            </b>
          </span>
          <div aria-hidden="true">
            {careers.map(({ id }, i) => (
              <i key={id} className={i < solved ? "filled" : ""} />
            ))}
          </div>
        </div>
      </header>
      <ul className="sim-grid">
        {careers.map(({ id, name, profession, description }) => {
          const ch = simResult(state.challenges[id]);
          return (
            <li key={id}>
              <Link to={"/professions/" + id} className="panel sim-role">
                <div className="sim-meta">
                  <CareerIcon id={id} />
                  {ch && !ch.legacy ? (
                    <span className="sim-tag">
                      <BadgeCheck size={15} />
                      {t.best(ch.score, ch.max)}
                      {ch.rating ? " · " + t.interest(ch.rating) : ""}
                    </span>
                  ) : ch?.legacy ? (
                    <span className="sim-tag">
                      <Clock3 size={15} />
                      {t.oldVersion}
                    </span>
                  ) : top === id ? (
                    <span className="sim-tag">
                      <Target size={15} />
                      {t.recommendations}
                    </span>
                  ) : (
                    <span>
                      <Clock3 size={15} />
                      {t.steps} · {t.minutes}
                    </span>
                  )}
                </div>
                <p className="sim-field">{name[lang]}</p>
                <h2>{profession[lang]}</h2>
                <p className="sim-summary">{description[lang]}</p>
                <div className="sim-start">
                  <span>
                    <small>{ch ? t.again : t.open}</small>
                    {simulations[id].title[lang]}
                  </span>
                  <ArrowRight size={20} />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="v2-row-links">
        <Link className="btn" to="/compare">
          <Scale size={18} />
          {t.compare}
        </Link>
        <Link className="btn" to="/future">
          <Telescope size={18} />
          {t.future}
        </Link>
      </div>
    </section>
  );
}

function Doc({ doc, lang }) {
  const { display, title, rows } = doc;
  return (
    <figure className={"sim-doc " + (display ?? "")}>
      <figcaption>{title[lang]}</figcaption>
      {display === "frames" && (
        <svg aria-hidden="true" viewBox="0 0 260 120" className="sim-drawing" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="66" y="12" width="128" height="96" />
          <rect x="75" y="21" width="110" height="78" />
          <path d="M66 12l9 9m119-9-9 9M66 108l9-9m119 9-9-9" />
          <path opacity=".45" strokeDasharray="4 4" d="M42 12h176M42 108h176M66 1v118M194 1v118" />
          <path opacity=".8" d="M207 12v96m-4-92 4-4 4 4m-8 88 4 4 4-4" />
        </svg>
      )}
      <dl>
        {rows.map(([k, v]) => (
          <div key={k.ru}>
            <dt>{k[lang]}</dt>
            <dd>{v[lang]}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

function Screen({ index, lang }) {
  const t = b[lang];
  return (
    <span className="sim-screen" aria-hidden="true">
      <b>{t.event}</b>
      {index !== 1 && (
        <span>
          {t.date} · {t.venue}
        </span>
      )}
      <strong>{index === 2 ? t.details : t.signUp}</strong>
    </span>
  );
}

function Simulator({ id }) {
  const { lang, update, state, prefs, results } = useStore();
  const t = b[lang];
  const sim = simulations[id];
  const c = careerById[id];
  const total = sim.steps.length;
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState(null);
  const [answers, setAnswers] = useState([]); // true/false per finished step
  const [done, setDone] = useState(false); // current step decided
  const [finished, setFinished] = useState(false);
  const saved = simResult(state.challenges[id]);
  const rating = finished ? saved?.rating ?? null : null;
  const best = useMemo(
    () => recommend({ prefs, results, current: id, answers: state.answers, goal: state.goal, ratings: state.challenges }, undefined, 1).find((r) => r.actual)?.item,
    [prefs, results, id, state.answers, state.goal, state.challenges],
  );
  const fieldRef = useRef(null);
  const feedbackRef = useRef(null);
  const summaryRef = useRef(null);
  const cur = sim.steps[step];
  const ok = picked !== null && cur.options[picked].ok;
  const score = answers.filter(Boolean).length;

  function decide() {
    if (picked === null || done) return;
    setDone(true);
    setAnswers((a) => [...a.slice(0, step), ok]);
    requestAnimationFrame(() => feedbackRef.current?.focus());
  }
  function next() {
    if (step + 1 < total) {
      setStep(step + 1);
      setPicked(null);
      setDone(false);
      requestAnimationFrame(() => fieldRef.current?.querySelector("input")?.focus());
      return;
    }
    const final = answers.filter(Boolean).length;
    const prev = state.challenges[id];
    const prevBest = prev && Number.isInteger(prev.max) && prev.max === total ? prev.score : 0;
    update({
      challenges: {
        ...state.challenges,
        [id]: { score: Math.max(final, prevBest), max: total, attempts: (prev?.attempts ?? 0) + 1, last: final, ...(saved?.rating ? { rating: saved.rating } : {}) },
      },
    });
    track("simulation_completed", { career: id, score: `${final}/${total}` });
    setFinished(true);
    requestAnimationFrame(() => summaryRef.current?.focus());
  }
  function restart() {
    setStep(0);
    setPicked(null);
    setAnswers([]);
    setDone(false);
    setFinished(false);
    requestAnimationFrame(() => fieldRef.current?.querySelector("input")?.focus());
  }
  function rate(r) {
    const prev = state.challenges[id];
    if (!prev) return;
    update({ challenges: { ...state.challenges, [id]: { ...prev, rating: r } } });
  }

  const verdict = score === total ? t.great : score >= total / 2 ? t.good : t.low;

  return (
    <section className="wrap page sim-page">
      <Link to="/professions" className="sim-back">
        <ArrowLeft size={18} />
        {t.all}
      </Link>
      <div className="sim-role-heading">
        <CareerIcon id={id} size={56} />
        <div>
          <p className="sim-field">{c.profession[lang]}</p>
          <h1>{sim.title[lang]}</h1>
        </div>
      </div>
      <div className="v2-sim-steps" aria-hidden="true">
        {sim.steps.map((_, i) => (
          <span key={i} className={i < answers.length ? (answers[i] ? "is-ok" : "is-miss") : i === step && !finished ? "is-current" : ""} />
        ))}
      </div>
      {!finished ? (
        <div className="sim-studio">
          <article className="panel sim-brief">
            <p className="v2-sim-count">{t.stepOf(step + 1, total)}</p>
            <p className={step ? "muted" : ""}>{sim.intro[lang]}</p>
            {cur.context && <p>{cur.context[lang]}</p>}
            {cur.doc && cur.doc.display !== "layouts" && <Doc doc={cur.doc} lang={lang} />}
            <details className="v2-duties">
              <summary>{t.duties}</summary>
              <ul>
                {c.duties.map((x) => (
                  <li key={x.ru}>{x[lang]}</li>
                ))}
              </ul>
              <p>
                <b>{t.education}:</b> {c.education[lang]}
              </p>
            </details>
          </article>
          <div className="panel sim-solution">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                decide();
              }}
            >
              <fieldset ref={fieldRef} disabled={done} key={step}>
                <legend>{cur.prompt[lang]}</legend>
                {cur.options.map((opt, i) => {
                  const on = picked === i;
                  const correct = done && opt.ok;
                  const wrong = done && on && !opt.ok;
                  return (
                    <label key={i} className={"sim-choice " + (correct ? "correct" : wrong ? "wrong" : on ? "picked" : "")}>
                      <input type="radio" name={"option-" + step} value={i} className="sr-only" onChange={() => setPicked(i)} checked={on} />
                      <span className="sim-letter" aria-hidden="true">
                        {correct ? <CircleCheck size={17} /> : wrong ? <X size={17} /> : [t.a, t.b, t.c][i]}
                      </span>
                      {cur.doc?.display === "layouts" ? (
                        <>
                          <Screen index={i} lang={lang} />
                          <span className="sr-only">{opt.label[lang]}</span>
                        </>
                      ) : cur.doc?.display === "code" && step === 0 ? (
                        <code>{opt.label[lang]}</code>
                      ) : (
                        opt.label[lang]
                      )}
                    </label>
                  );
                })}
              </fieldset>
              {!done && (
                <button type="submit" disabled={picked === null} className="btn primary">
                  {t.decide}
                  <ArrowRight size={18} />
                </button>
              )}
            </form>
            {done && (
              <div className="sim-feedback" ref={feedbackRef} tabIndex={-1} role="status">
                <div className={"sim-verdict " + (ok ? "success" : "")}>
                  <b>
                    {ok ? <BadgeCheck size={20} /> : <Info size={20} />}
                    {ok ? t.success : t.error}
                  </b>
                </div>
                <h2>{t.consequence}</h2>
                <p>{cur.options[picked].consequence[lang]}</p>
                {!ok && (
                  <p>
                    <b>
                      {t.answer} — {cur.options.find((o) => o.ok).label[lang]}
                    </b>
                  </p>
                )}
                <h2>{t.why}</h2>
                <p>{cur.explain[lang]}</p>
                <div className="sim-actions">
                  <button type="button" className="btn primary" onClick={next}>
                    {step + 1 < total ? t.nextDecision : t.showResult}
                    <ArrowRight size={17} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="panel v2-sim-summary" ref={summaryRef} tabIndex={-1}>
          <h2>{t.summary}</h2>
          <p className="v2-sim-score">
            <b>{t.correct(score, total)}</b>
          </p>
          <p>{verdict}</p>
          <ol className="v2-sim-review">
            {sim.steps.map((st, i) => (
              <li key={i} className={answers[i] ? "is-ok" : "is-miss"}>
                {answers[i] ? <CircleCheck size={16} aria-hidden="true" /> : <Info size={16} aria-hidden="true" />}
                {st.prompt[lang]}
              </li>
            ))}
          </ol>
          <fieldset className="v2-rating">
            <legend>{t.rateQ}</legend>
            <p className="v2-note">{t.rateHint}</p>
            <div>
              {[1, 2, 3, 4, 5].map((r) => (
                <label key={r} className={rating === r ? "is-on" : ""}>
                  <input type="radio" name="rating" value={r} checked={rating === r} onChange={() => rate(r)} className="sr-only" />
                  <span aria-hidden="true">{r}</span>
                  <span className="sr-only">{t.rate(r)}</span>
                </label>
              ))}
            </div>
            {rating && (
              <p role="status" className="v2-done">
                <CircleCheck size={16} aria-hidden="true" />
                {t.rated(rating)}
              </p>
            )}
          </fieldset>
          <h2>{t.nextTitle}</h2>
          <p>{rating && rating <= 2 ? t.lowInterest : sim.next[lang]}</p>
          {(!rating || rating > 2) && (
            <Link className="sim-local" to={best ? "/opportunities/" + best.id + "?career=" + id : "/opportunities?career=" + id}>
              <MapPinned size={20} />
              {best?.title[lang] ?? t.opportunities}
              <ArrowRight size={18} />
            </Link>
          )}
          <div className="sim-actions">
            {rating && rating <= 2 ? (
              <Link className="btn primary" to="/professions">
                <Compass size={17} />
                {t.another}
              </Link>
            ) : (
              <Link className="btn primary" to="/roadmap" onClick={() => update({ direction: id })}>
                <Route size={17} />
                {t.map}
              </Link>
            )}
            <button type="button" className="btn" onClick={restart}>
              <RotateCcw size={17} />
              {t.tryAgain}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
