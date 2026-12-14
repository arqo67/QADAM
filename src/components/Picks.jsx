// «Подобрано для тебя»: up to 5 opportunities ranked by the transparent algorithm in lib/recommend.js.
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CircleHelp, Compass, ListChecks, Sparkles, Wrench } from "lucide-react";
import { useStore } from "../state/store.jsx";
import { ot } from "../i18n/opps.js";
import { careerById } from "../data/careers.js";
import { interestLabels } from "../data/questions.js";
import { recommend, GOALS, WEIGHTS } from "../lib/recommend.js";
import { orgOf } from "../lib/catalog.js";
import { StatusBadge, priceLabel } from "./OpportunityCard.jsx";
import CareerIcon from "./CareerIcon.jsx";

const T = {
  ru: {
    title: "Подобрано для тебя",
    intro: "Подбор пересчитывается, когда ты меняешь направление, цель или ответы теста.",
    goal: "Твоя цель сейчас",
    goals: { try: "Попробовать профессию", admission: "Подготовиться к поступлению", skills: "Развить навыки", compete: "Поучаствовать в конкурсе", help: "Помогать людям", network: "Познакомиться со специалистами" },
    anyGoal: "Без цели",
    match: "Совпадение",
    why: "Почему подходит",
    skills: "Что развивает",
    profession: "Связь с профессией",
    todo: "Что сделать",
    unknown: "Не учтено (нет данных)",
    unknownFacts: "Уточнить у организатора",
    facts: { price: "стоимость", format: "формат", age: "возраст и класс", date: "даты", nextDate: "будет ли следующий набор" },
    params: { direction: "направление", interests: "интересы", budget: "бюджет", format: "формат", time: "время", goal: "цель" },
    reasons: {
      direction: (c) => `Направление «${c}»`,
      interests: (l) => (l.length ? `Твои ответы: «${l.slice(0, 2).join("», «")}»` : "Совпадает с твоими интересами"),
      budget: "Укладывается в твой бюджет",
      format: "Подходит формат",
      time: "Хватит твоего времени",
      goal: "Совпадает с твоей целью",
    },
    steps: {
      form: "Открой официальную форму записи",
      write: "Подготовь обращение и отправь его сам",
      call: "Позвони и уточни условия",
      site: "Открой официальную страницу и проверь, как записаться",
      next: "Узнай, когда будет следующий набор",
    },
    open: "Открыть",
    disclaimer: "Это результат алгоритма по твоим ответам и данным организаций, а не научный прогноз. Процент считается только по известным параметрам.",
    weights: "Веса: направление 40%, интересы 20%, бюджет 15%, формат 10%, время 10%, цель 5%. Класс, возраст и прошедшие сроки — обязательные условия.",
    none: "Пока нет вариантов, подходящих по обязательным условиям. Посмотри весь каталог или смени направление.",
    catalog: "Весь каталог",
    past: "Проводилось раньше — спроси о следующем наборе",
  },
  kz: {
    title: "Саған іріктелгені",
    intro: "Бағытты, мақсатты немесе тест жауаптарын өзгерткенде іріктеу қайта есептеледі.",
    goal: "Қазіргі мақсатың",
    goals: { try: "Мамандықты байқап көру", admission: "Оқуға түсуге дайындалу", skills: "Дағдыларды дамыту", compete: "Байқауға қатысу", help: "Адамдарға көмектесу", network: "Мамандармен танысу" },
    anyGoal: "Мақсатсыз",
    match: "Сәйкестік",
    why: "Неге сай келеді",
    skills: "Нені дамытады",
    profession: "Мамандықпен байланысы",
    todo: "Не істеу керек",
    unknown: "Ескерілмеді (дерек жоқ)",
    unknownFacts: "Ұйымдастырушыдан нақтыла",
    facts: { price: "құны", format: "форматы", age: "жасы мен сыныбы", date: "күндері", nextDate: "келесі қабылдау бола ма" },
    params: { direction: "бағыт", interests: "қызығушылық", budget: "бюджет", format: "формат", time: "уақыт", goal: "мақсат" },
    reasons: {
      direction: (c) => `«${c}» бағыты`,
      interests: (l) => (l.length ? `Жауаптарың: «${l.slice(0, 2).join("», «")}»` : "Қызығушылықтарыңа сай"),
      budget: "Бюджетіңе сыяды",
      format: "Форматы сай",
      time: "Уақытың жетеді",
      goal: "Мақсатыңа сай",
    },
    steps: {
      form: "Ресми жазылу формасын аш",
      write: "Хабарлама дайындап, оны өзің жібер",
      call: "Қоңырау шалып, шарттарын нақтыла",
      site: "Ресми бетті ашып, қалай жазылуға болатынын тексер",
      next: "Келесі қабылдау қашан болатынын біл",
    },
    open: "Ашу",
    disclaimer: "Бұл жауаптарың мен ұйымдар деректері бойынша алгоритм нәтижесі, ғылыми болжам емес. Пайыз тек белгілі параметрлер бойынша есептеледі.",
    weights: "Салмақтар: бағыт 40%, қызығушылық 20%, бюджет 15%, формат 10%, уақыт 10%, мақсат 5%. Сынып, жас және өткен мерзімдер — міндетті шарттар.",
    none: "Міндетті шарттарға сай нұсқа әзірге жоқ. Бүкіл каталогты қара немесе бағытты өзгерт.",
    catalog: "Бүкіл каталог",
    past: "Бұрын өткен — келесі қабылдау туралы сұра",
  },
};

function stepsFor(o, actual, t) {
  const c = o.contacts ?? {};
  const s = [];
  if (!actual) s.push(t.steps.next);
  if (o.registration) s.push(t.steps.form);
  if (c.whatsapp?.length || c.emails?.length || c.telegram) s.push(t.steps.write);
  if (c.phones?.length) s.push(t.steps.call);
  if (!s.length || (!o.registration && !c.whatsapp?.length && !c.emails?.length && !c.phones?.length)) s.push(t.steps.site);
  return s.slice(0, 3);
}

export default function Picks({ career }) {
  const { lang, state, prefs, results, current, update } = useStore();
  const t = T[lang];
  const d = ot[lang];
  const dir = career ?? current;
  const recs = useMemo(
    () => recommend({ prefs, results, current: dir, answers: state.answers, goal: state.goal, ratings: state.challenges }),
    [prefs, results, dir, state.answers, state.goal, state.challenges],
  );
  const labels = interestLabels(state.answers, dir, lang);

  return (
    <section className="v2-picks" aria-labelledby="picks-h">
      <div className="as-opportunities-heading">
        <h2 id="picks-h">
          <Sparkles size={22} aria-hidden="true" /> {t.title}
        </h2>
        <Link className="btn" to={"/opportunities?career=" + dir}>
          {t.catalog}
          <ArrowRight size={18} />
        </Link>
      </div>
      <p className="muted">{t.intro}</p>
      <div className="v2-goals" role="group" aria-label={t.goal}>
        <span>{t.goal}:</span>
        {GOALS.map((g) => (
          <button
            key={g}
            type="button"
            aria-pressed={state.goal === g}
            onClick={() => {
              update({ goal: state.goal === g ? null : g });
            }}
          >
            {t.goals[g]}
          </button>
        ))}
      </div>
      {recs.length === 0 ? (
        <p className="as-empty muted">{t.none}</p>
      ) : (
        <ol className="v2-pick-list">
          {recs.map((r) => {
            const o = r.item;
            const good = Object.keys(WEIGHTS).filter((k) => r.comp[k] !== null && r.comp[k] >= 0.6);
            const main = o.careers.includes(dir) ? dir : o.careers[0];
            return (
              <li key={o.id} className="panel v2-pick">
                <div className="v2-pick-head">
                  <CareerIcon id={main} size={42} />
                  <div>
                    <small>
                      {d.types[o.type]} · {orgOf(o).short[lang]}
                    </small>
                    <h3>
                      <Link to={"/opportunities/" + o.id + "?career=" + main} state={{ from: "/assessment" }}>
                        {o.title[lang]}
                      </Link>
                    </h3>
                  </div>
                  <div className="v2-score" aria-label={`${t.match}: ${Math.round(r.score * 100)}%`}>
                    <b>{Math.round(r.score * 100)}%</b>
                    <span className="as-meter" aria-hidden="true">
                      <span style={{ width: Math.round(r.score * 100) + "%" }} />
                    </span>
                  </div>
                </div>
                <div className="v2-pick-meta">
                  <StatusBadge item={o} />
                  <span>{priceLabel(o.price, lang)}</span>
                </div>
                {!r.actual && <p className="v2-note">{t.past}</p>}
                <div className="v2-pick-grid">
                  <div>
                    <h4>
                      <ListChecks size={16} aria-hidden="true" /> {t.why}
                    </h4>
                    <ul>
                      {good.map((k) => (
                        <li key={k}>{k === "direction" ? t.reasons.direction(careerById[main].name[lang]) : k === "interests" ? t.reasons.interests(labels) : t.reasons[k]}</li>
                      ))}
                      {good.length === 0 && <li>{t.reasons.direction(careerById[main].name[lang])}</li>}
                    </ul>
                  </div>
                  <div>
                    <h4>
                      <Wrench size={16} aria-hidden="true" /> {t.skills}
                    </h4>
                    <p>{o.skills?.[lang] ?? d.unknown}</p>
                    <h4>
                      <Compass size={16} aria-hidden="true" /> {t.profession}
                    </h4>
                    <p>
                      <Link to={"/professions/" + main}>{careerById[main].profession[lang]}</Link>
                    </p>
                  </div>
                  <div>
                    <h4>
                      <ArrowRight size={16} aria-hidden="true" /> {t.todo}
                    </h4>
                    <ol className="v2-steps">
                      {stepsFor(o, r.actual, t).map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                  </div>
                </div>
                {(r.unknownParams.length > 0 || r.unknownFacts.length > 0) && (
                  <p className="v2-unknown">
                    <CircleHelp size={15} aria-hidden="true" />
                    <span className="v2-unknown-lines">
                    {r.unknownParams.length > 0 && (
                      <span>
                        {t.unknown}: {r.unknownParams.map((k) => t.params[k]).join(", ")}.{" "}
                      </span>
                    )}
                    {r.unknownFacts.length > 0 && (
                      <span>
                        {t.unknownFacts}: {r.unknownFacts.map((k) => t.facts[k]).join(", ")}.
                      </span>
                    )}
                    </span>
                  </p>
                )}
                <Link className="btn small primary v2-pick-open" to={"/opportunities/" + o.id + "?career=" + main} state={{ from: "/assessment" }}>
                  {t.open}
                  <ArrowRight size={16} />
                </Link>
              </li>
            );
          })}
        </ol>
      )}
      <p className="as-explainer muted">{t.disclaimer}</p>
      <p className="as-explainer muted">{t.weights}</p>
    </section>
  );
}
