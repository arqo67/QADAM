import { useLayoutEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Atom,
  BookOpen,
  Bot,
  Brain,
  BriefcaseBusiness,
  Calculator,
  ChartNoAxesColumn,
  ChartNoAxesCombined,
  Check,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  Clock3,
  PencilLine,
  Lightbulb,
  BookMarked,
  Dumbbell,
  CodeXml,
  Coins,
  DraftingCompass,
  FlaskConical,
  Gift,
  GraduationCap,
  Handshake,
  HeartHandshake,
  HeartPulse,
  Info,
  Landmark,
  Laptop,
  LockKeyhole,
  MapPin,
  Monitor,
  NotebookPen,
  Palette,
  PenTool,
  Puzzle,
  Rocket,
  RotateCcw,
  Route,
  School,
  Settings,
  Sparkles,
  Stethoscope,
  Table2,
  Target,
  Users,
  Wallet,
  Scale,
} from "lucide-react";
import { useStore } from "../state/store.jsx";
import { questions, selectedOptions, breakdown, MAX_SCORE, maxScore, unansweredScored, CUSTOM_BUDGET_MAX } from "../data/questions.js";
import { simulations, simResult } from "../data/simulations.js";
import ConsultLink from "../components/ConsultLink.jsx";
import { careerById } from "../data/careers.js";
import { track } from "../lib/analytics.js";
import CareerIcon from "../components/CareerIcon.jsx";
import Picks from "../components/Picks.jsx";
import "../styles/assessment.css";

const P = {
  ru: {
    title: "Тест на профориентацию",
    restart: "Начать заново",
    retake: "Пройти заново",
    confirmTitle: "Начать тест заново?",
    confirmText: "Ответы и результат теста удалятся. Сохранённые возможности, история действий и прогресс по профессиям останутся.",
    cancel: "Отмена",
    progress: (n, total) => "Вопрос " + n + " из " + total,
    single: "Выбери один вариант",
    multi: (n) => "Выбери от 1 до " + n + " вариантов",
    limit: "Чтобы выбрать другой вариант, сначала сними одну отметку.",
    required: "Выбери ответ, чтобы продолжить.",
    previous: "Назад",
    next: "Далее",
    finish: "Посмотреть результаты",
    privacy: "Твои ответы сохраняются только в этом браузере.",
    topics: { grade: "Класс", interests: "Интересы", subjects: "Предметы", situation: "Ситуация", profession: "Профессия", activities: "Занятия", skills: "Навыки", values: "Ценности", environment: "Среда работы", hours: "Время", budget: "Бюджет", format: "Формат" },
    results: "Результаты теста",
    matches: "Твои направления",
    select: "Выбери направление, чтобы узнать о навыках и первых шагах.",
    guidance:
      "Процент совпадения служит ориентиром. Тест не проходил научную проверку как психологическая методика и не предсказывает вероятность успеха в профессии.",
    why: "Какие ответы повлияли на результат",
    noMatch: "Прямых совпадений нет. Можно изучить это направление для сравнения.",
    skills: "Какие навыки развивать",
    firstAction: "Твой первый шаг",
    roadmap: "Построить карьерный маршрут",
    simulator: "Попробовать профессию",
    compare: "Сравнить с другим направлением",
    method: "Как рассчитано совпадение?",
    calculation:
      "За каждый ответ направление получает от 0 до 3 баллов. Если ответов несколько, берём самый высокий балл для каждого направления. Умножаем баллы на вес вопроса и делим сумму на максимум по вопросам, на которые ты ответил(а). При равенстве важнее твой выбор профессии. Случайных чисел нет: тот же набор ответов всегда даёт тот же результат.",
    constraints: "Класс, время, бюджет и формат влияют только на подбор возможностей.",
    total: "Сумма баллов",
    notAnswered: "нет ответа — не учитывается",
    customLabel: "Твоя сумма на одну программу, ₸",
    customHint: "Только цифры, от 0 до 1 000 000. Бюджет влияет на подбор мероприятий, но не на профессии.",
    customBad: "Введи сумму цифрами от 0 до 1 000 000 ₸.",
    newQuestions: (n) => `Мы добавили ${n} ${n === 1 ? "новый вопрос" : n < 5 ? "новых вопроса" : "новых вопросов"}. Ответь на них — результат станет точнее. Остальные ответы сохранятся.`,
    answerNew: "Ответить на новые вопросы",
    strengths: "Твои сильные стороны",
    strengthsNone: "Отметь в тесте, что у тебя уже получается, — и здесь появятся твои сильные стороны.",
    subjects: "Школьные предметы",
    practice: "Практическое задание",
    practiceText: "Реши рабочую ситуацию в симуляторе: несколько решений, последствия и разбор.",
    practiceDone: (x, y) => `Ты уже решил(а) ${x} из ${y}. Можно пройти ещё раз.`,
    because: "Почему именно это направление",
    advisory: "Тест носит рекомендательный характер: он помогает выбрать, что попробовать, но не решает за тебя.",
    nextTitle: "Следующий шаг",
  },
  kz: {
    title: "Кәсіптік бағдар тесті",
    restart: "Қайта бастау",
    retake: "Қайта өту",
    confirmTitle: "Тестті қайта бастайсың ба?",
    confirmText: "Жауаптарың мен тест нәтижесі жойылады. Сақталған мүмкіндіктер, әрекеттер тарихы және мамандықтар бойынша жетістіктерің қалады.",
    cancel: "Бас тарту",
    progress: (n, total) => n + "-сұрақ / " + total,
    single: "Бір нұсқаны таңда",
    multi: (n) => "1-ден " + n + " нұсқаға дейін таңда",
    limit: "Басқа нұсқаны таңдау үшін алдымен бір белгіні алып таста.",
    required: "Жалғастыру үшін жауап таңда.",
    previous: "Артқа",
    next: "Келесі",
    finish: "Нәтижені көру",
    privacy: "Жауаптарың тек осы браузерде сақталады.",
    topics: { grade: "Сынып", interests: "Қызығушылықтар", subjects: "Пәндер", situation: "Жағдаят", profession: "Мамандық", activities: "Іс-әрекет", skills: "Дағдылар", values: "Құндылықтар", environment: "Жұмыс ортасы", hours: "Уақыт", budget: "Бюджет", format: "Формат" },
    results: "Тест нәтижелері",
    matches: "Саған сай бағыттар",
    select: "Қажетті дағдылар мен алғашқы қадамдар туралы білу үшін бағытты таңда.",
    guidance:
      "Сәйкестік пайызы тек бағдар береді. Тест психологиялық әдістеме ретінде ғылыми тексерістен өтпеген және мамандықта табысқа жету ықтималдығын болжамайды.",
    why: "Нәтижеге әсер еткен жауаптарың",
    noMatch: "Тікелей сәйкестік жоқ. Салыстыру үшін осы бағытпен де танысып көр.",
    skills: "Қандай дағдыларды дамыту керек",
    firstAction: "Алғашқы қадамың",
    roadmap: "Мансап бағытын құру",
    simulator: "Мамандықты сынап көр",
    compare: "Басқа бағытпен салыстыру",
    method: "Сәйкестік қалай есептеледі?",
    calculation:
      "Әр жауап үшін бағыт 0-ден 3-ке дейін ұпай алады. Бірнеше жауап таңдасаң, әр бағыт үшін ең жоғары ұпайды аламыз. Ұпайды сұрақтың салмағына көбейтіп, қосындысын сен жауап берген сұрақтар бойынша ең жоғары ұпайға бөлеміз. Ұпай тең болса, мамандық таңдауыңа басымдық беріледі. Кездейсоқ сандар жоқ: бірдей жауаптар әрдайым бірдей нәтиже береді.",
    constraints: "Сынып, уақыт, бюджет пен оқу форматы тек мүмкіндіктерді іріктеуге әсер етеді.",
    total: "Жалпы ұпай",
    notAnswered: "жауап жоқ — есептелмейді",
    customLabel: "Бір бағдарламаға бөлетін сомаң, ₸",
    customHint: "Тек сандар, 0-ден 1 000 000-ға дейін. Бюджет іс-шараларды іріктеуге әсер етеді, мамандыққа емес.",
    customBad: "Соманы 0-ден 1 000 000 ₸-ге дейін санмен жаз.",
    newQuestions: (n) => `Біз ${n} жаңа сұрақ қостық. Оларға жауап бер — нәтиже дәлірек болады. Қалған жауаптарың сақталады.`,
    answerNew: "Жаңа сұрақтарға жауап беру",
    strengths: "Күшті жақтарың",
    strengthsNone: "Тестте нені жақсы істей алатыныңды белгіле — мұнда күшті жақтарың шығады.",
    subjects: "Мектеп пәндері",
    practice: "Практикалық тапсырма",
    practiceText: "Симуляторда жұмыс жағдаятын шеш: бірнеше шешім, салдары және талдау.",
    practiceDone: (x, y) => `Сен ${y} қадамның ${x}-ін дұрыс шештің. Қайта өтуге болады.`,
    because: "Неге дәл осы бағыт",
    advisory: "Тест кеңес беру сипатында: ол не байқап көру керегін таңдауға көмектеседі, бірақ сен үшін шешпейді.",
    nextTitle: "Келесі қадам",
  },
};

const ICONS = {
  grade: [BookOpen, BookOpen, NotebookPen, School, GraduationCap, GraduationCap],
  situation: [Settings, Laptop, PenTool, Calculator, HeartPulse, Handshake],
  values: [HeartHandshake, DraftingCompass, Rocket, Calculator, Palette, Bot],
  environment: [Stethoscope, Settings, Monitor, Palette, Users, Table2],
  interests: [Palette, HeartPulse, ChartNoAxesCombined, Settings, Rocket, Monitor],
  subjects: [Atom, Calculator, PenTool, Laptop, Landmark, FlaskConical],
  profession: [CodeXml, Stethoscope, ChartNoAxesCombined, Palette, BriefcaseBusiness, DraftingCompass, CircleHelp],
  activities: [Users, Brain, DraftingCompass, Bot, PenTool, Calculator],
  skills: [Table2, Palette, HeartHandshake, Puzzle, Brain, Handshake],
  hours: [Clock3, Clock3, Clock3, Clock3],
  budget: [Gift, Coins, Wallet, Landmark, PencilLine, CircleHelp],
  format: [Laptop, MapPin, School],
};

function Restart({ onRestart }) {
  const { lang, state } = useStore();
  const t = P[lang];
  const ref = useRef(null);
  return (
    <>
      <button
        type="button"
        className="as-restart"
        onClick={() => {
          // <dialog> fallback for very old browsers
          if (ref.current?.showModal) ref.current.showModal();
          else if (window.confirm(t.confirmTitle)) onRestart();
        }}
      >
        <RotateCcw size={16} />
        {state.finished ? t.retake : t.restart}
      </button>
      <dialog className="as-dialog panel" aria-labelledby="as-confirm" aria-describedby="as-warning" ref={ref}>
        <h2 id="as-confirm">{t.confirmTitle}</h2>
        <p id="as-warning" className="muted">
          {t.confirmText}
        </p>
        <div className="as-confirm-actions">
          <button className="btn" type="button" onClick={() => ref.current?.close()}>
            {t.cancel}
          </button>
          <button
            className="btn primary"
            type="button"
            onClick={() => {
              ref.current?.close();
              onRestart();
            }}
          >
            {t.restart}
          </button>
        </div>
      </dialog>
    </>
  );
}

function Results({ onRestart, titleRef }) {
  const { lang, state, results, update } = useStore();
  const t = P[lang];
  const top = results.slice(0, 3);
  const [params, setParams] = useSearchParams();
  const chosen = top.find((r) => r.id === params.get("career"))?.id ?? top.find((r) => r.id === state.direction)?.id ?? top[0].id;
  const c = careerById[chosen];
  const rows = breakdown(state.answers, chosen);
  const sum = rows.reduce((s, r) => s + r.total, 0);
  const max = maxScore(state.answers) || MAX_SCORE;
  const reasons = rows
    .filter((r) => r.total)
    .sort((a, b) => b.total - a.total)
    .slice(0, 3);
  const other = top.find((r) => r.id !== chosen)?.id;
  const missing = unansweredScored(state.answers);
  const skillsQ = questions.find((q) => q.id === "skills");
  const strengths = selectedOptions(skillsQ, state.answers)
    .sort((a, b) => (b.points?.[chosen] ?? 0) - (a.points?.[chosen] ?? 0))
    .map((o) => o.label[lang]);
  const sim = simResult(state.challenges[chosen]);

  return (
    <div className="wrap page as-report">
      <div className="as-report-top">
        <span className="eyebrow">
          <ChartNoAxesColumn size={18} />
          {t.results}
        </span>
        <Restart
          onRestart={() => {
            if (params.has("career")) setParams({}, { replace: true });
            onRestart();
          }}
        />
      </div>
      <h1 className="page-title" tabIndex={-1} ref={titleRef}>
        {t.matches}
      </h1>
      {missing.length > 0 && (
        <div className="v2-new-questions panel" role="note">
          <p>{t.newQuestions(missing.length)}</p>
          <button
            type="button"
            className="btn primary"
            onClick={() => update({ finished: false, step: questions.findIndex((q) => q.id === missing[0].id) })}
          >
            {t.answerNew}
            <ArrowRight size={17} />
          </button>
        </div>
      )}
      <fieldset>
        <legend className="as-intro muted">{t.select}</legend>
        <div className="as-matches">
          {top.map(({ id, score }) => (
            <label key={id} className={"panel as-match" + (chosen === id ? " is-selected" : "")}>
              <input
                className="as-input"
                name="direction"
                type="radio"
                value={id}
                checked={chosen === id}
                onChange={() => setParams({ career: id }, { replace: true })}
              />
              <CareerIcon id={id} size={42} />
              <span className="as-match-name">{careerById[id].name[lang]}</span>
              <span className="as-meter" aria-hidden="true">
                <span style={{ width: score + "%" }} />
              </span>
              <strong>{score}%</strong>
            </label>
          ))}
        </div>
      </fieldset>
      <p className="as-explainer muted">
        <Info size={17} />
        {t.advisory} {t.guidance}
      </p>
      <article className="as-recommendation panel as-enter" key={chosen}>
        <div className="as-reason">
          <h2 aria-live="polite">{c.profession[lang]}</h2>
          <p>{c.description[lang]}</p>
          <h3>{t.because}</h3>
          {reasons.length > 0 ? (
            <ul>
              {reasons.map((r) => (
                <li key={r.question}>
                  <CircleCheck size={17} />
                  <span>
                    <b>{t.topics[r.question]}:</b> {r.label?.[lang]}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>{t.noMatch}</p>
          )}
          <div className="v2-result-grid">
            <section>
              <h3>
                <Dumbbell size={17} aria-hidden="true" /> {t.strengths}
              </h3>
              {strengths.length ? (
                <ul className="as-skills">
                  {strengths.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              ) : (
                <p className="muted">{t.strengthsNone}</p>
              )}
            </section>
            <section>
              <h3>
                <Lightbulb size={17} aria-hidden="true" /> {t.skills}
              </h3>
              <ul className="as-skills">
                {c.skills.map((x) => (
                  <li key={x.ru}>{x[lang]}</li>
                ))}
              </ul>
            </section>
            <section>
              <h3>
                <BookMarked size={17} aria-hidden="true" /> {t.subjects}
              </h3>
              <ul className="as-skills">
                {c.subjects.map((x) => (
                  <li key={x.ru}>{x[lang]}</li>
                ))}
              </ul>
            </section>
          </div>
          <section className="v2-practice">
            <h3>
              <Sparkles size={17} aria-hidden="true" /> {t.practice}: {simulations[chosen].title[lang]}
            </h3>
            <p>{sim ? t.practiceDone(sim.score, sim.max) : t.practiceText}</p>
          </section>
        </div>
        <div className="as-first-action">
          <Target size={28} />
          <h3>{t.nextTitle}</h3>
          <p>{c.nextStep[lang]}</p>
          <Link className="btn primary" to={"/professions/" + chosen} onClick={() => update({ direction: chosen })}>
            <Sparkles size={17} />
            {t.simulator}
          </Link>
          <Link className="btn" to="/roadmap" onClick={() => update({ direction: chosen })}>
            <Route size={19} />
            {t.roadmap}
          </Link>
          {other && (
            <Link className="btn" to={`/compare?a=${chosen}&b=${other}`}>
              <Scale size={17} />
              {t.compare}
            </Link>
          )}
          <ConsultLink />
        </div>
      </article>
      <details className="as-calculation panel">
        <summary>{t.method}</summary>
        <p>{t.calculation}</p>
        <dl>
          {rows.map((r) => (
            <div key={r.question}>
              <dt>{t.topics[r.question]}</dt>
              <dd>{r.answered ? `${r.points} × ${r.weight} = ${r.total}` : t.notAnswered}</dd>
            </div>
          ))}
          <div>
            <dt>{t.total}</dt>
            <dd>
              {sum} / {max} {(sum * 100) % max ? "≈" : "="} {Math.round((sum * 100) / max)}%
            </dd>
          </div>
        </dl>
        <p>{t.constraints}</p>
      </details>
      <Picks career={chosen} />
    </div>
  );
}

export default function Assessment() {
  const { lang, state, update, storageFailed } = useStore();
  const t = P[lang];
  const step = Math.min(state.step, questions.length - 1);
  const q = questions[step];
  const chosen = selectedOptions(q, state.answers).map((o) => o.id);
  const single = q.max === 1;
  const last = step === questions.length - 1;
  const [alert, setAlert] = useState(null);
  const needAmount = q.id === "budget" && chosen.includes("custom");
  const [amount, setAmount] = useState(state.budgetCustom === null ? "" : String(state.budgetCustom));
  const amountOk = /^\d{1,7}$/.test(amount.trim()) && Number(amount) <= CUSTOM_BUDGET_MAX;
  const moved = useRef(false);
  const titleRef = useRef(null);

  useLayoutEffect(() => {
    if (!moved.current) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    titleRef.current?.focus({ preventScroll: true });
    moved.current = false;
  }, [step, state.finished]);

  function restart() {
    setAlert(null);
    moved.current = step > 0 || state.finished;
    update({ step: 0, answers: {}, finished: false });
  }

  function toggle(id) {
    if (!single && !chosen.includes(id) && chosen.length >= q.max) {
      setAlert("limit");
      return;
    }
    const next = single ? [id] : chosen.includes(id) ? chosen.filter((x) => x !== id) : [...chosen, id];
    if (!Object.keys(state.answers).length) track("assessment_started");
    setAlert(null);
    update({ answers: { ...state.answers, [q.id]: next } });
  }

  function go(i) {
    setAlert(null);
    moved.current = true;
    update({ step: i });
  }

  function submit(e) {
    e.preventDefault();
    if (!chosen.length) {
      setAlert("required");
      return;
    }
    if (needAmount && !amountOk) {
      setAlert("customBad");
      document.getElementById("as-budget-amount")?.focus();
      return;
    }
    if (!last) return go(step + 1);
    const missing = questions.findIndex((x) => !selectedOptions(x, state.answers).length);
    if (missing !== -1) return go(missing);
    setAlert(null);
    moved.current = true;
    track("assessment_completed");
    update({ finished: true, direction: null });
  }

  if (state.finished) return <Results onRestart={restart} titleRef={titleRef} />;

  return (
    <div className="wrap page as-quiz">
      <form className="panel as-card" onSubmit={submit}>
        <div className="as-card-heading">
          <h1>
            <span>
              <Target size={22} />
            </span>
            {t.title}
          </h1>
          <Restart onRestart={restart} />
        </div>
        <div className="as-count">
          <span id="as-step">{t.progress(step + 1, questions.length)}</span>
          <span>{t.topics[q.id]}</span>
        </div>
        <div role="progressbar" className="as-progress" aria-label={t.title} aria-valuenow={step + 1} aria-valuemin={0} aria-valuemax={questions.length}>
          {questions.map((x, i) => (
            <span key={x.id} className={i <= step ? "is-filled" : ""} />
          ))}
        </div>
        <div className="as-enter" key={q.id}>
          <h2 tabIndex={-1} id="as-question" ref={titleRef} aria-describedby="as-step as-hint">
            {q.title[lang]}
          </h2>
          <div id="as-hint" className="as-hint muted">
            <span>{single ? t.single : t.multi(q.max)}</span>
            {!single && (
              <span aria-live="polite">
                {chosen.length} / {q.max}
              </span>
            )}
          </div>
          <fieldset aria-labelledby="as-question" aria-describedby="as-hint">
            <div className={"as-options as-" + q.id}>
              {q.options.map(({ id, label }, i) => {
                const on = chosen.includes(id);
                const Icon = ICONS[q.id][i] ?? CircleCheck;
                return (
                  <label key={id} className={"as-option" + (on ? " is-selected" : "")}>
                    <input className="as-input" name={q.id} type={single ? "radio" : "checkbox"} checked={on} value={id} onChange={() => toggle(id)} />
                    <span aria-hidden="true" className="as-tile">
                      <Icon size={21} />
                    </span>
                    <span>{label[lang]}</span>
                    <span className={"as-mark" + (single ? " is-round" : "")} aria-hidden="true">
                      {on && <Check size={14} strokeWidth={3} />}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
          {needAmount && (
            <div className="v2-amount">
              <label htmlFor="as-budget-amount">{t.customLabel}</label>
              <input
                id="as-budget-amount"
                inputMode="numeric"
                autoComplete="off"
                maxLength={7}
                value={amount}
                aria-describedby="as-budget-hint"
                aria-invalid={alert === "customBad"}
                onChange={(e) => {
                  const v = e.target.value.replace(/[^\d]/g, "");
                  setAmount(v);
                  setAlert(null);
                  const n = Number(v);
                  update({ budgetCustom: v && n <= CUSTOM_BUDGET_MAX ? n : null });
                }}
              />
              <small id="as-budget-hint">{t.customHint}</small>
            </div>
          )}
          {alert && (
            <p className="as-alert" role="alert">
              <CircleAlert size={16} />
              {t[alert]}
            </p>
          )}
        </div>
        <div className="as-actions">
          <button type="button" className="btn" disabled={step === 0} onClick={() => go(step - 1)}>
            <ArrowLeft size={18} />
            {t.previous}
          </button>
          <button type="submit" className="btn primary">
            {last ? t.finish : t.next}
            <ArrowRight size={18} />
          </button>
        </div>
      </form>
      {!storageFailed && (
        <p className="as-privacy muted">
          <LockKeyhole size={15} />
          {t.privacy}
        </p>
      )}
    </div>
  );
}
