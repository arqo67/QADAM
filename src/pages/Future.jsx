import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, Briefcase, ExternalLink, FlaskConical, GraduationCap, School, Sprout, Wrench, Info } from "lucide-react";
import { useStore } from "../state/store.jsx";
import { careers, careerById } from "../data/careers.js";
import { future, stageText, STAGES, FUTURE_CHECKED } from "../data/future.js";
import { opportunityById } from "../data/opportunities.js";
import { orgOf } from "../lib/catalog.js";
import { formatDate } from "../lib/time.js";
import { StatusBadge } from "../components/OpportunityCard.jsx";
import CareerIcon from "../components/CareerIcon.jsx";

const ICON = { school: School, trial: FlaskConical, education: GraduationCap, practice: Wrench, job: Briefcase, growth: Sprout };

const T = {
  ru: {
    title: "Моё будущее в Караганде",
    intro: "Путь от школы до первой работы и развития. Местные факты взяты с официальных страниц — у каждого указан источник.",
    direction: "Направление",
    skills: "Навыки",
    now: "Что сделать сейчас",
    subjects: "Предметы",
    local: "Где попробовать в Караганде",
    education: "Где учиться",
    practice: "Практика",
    employers: "Возможные работодатели",
    noEmployers: "Официальных местных источников о работодателях для этого направления не найдено. Спроси в вузе, где работают выпускники.",
    sources: "Источники",
    checked: "Проверено",
    noGuarantee: "Это ориентир, а не гарантия поступления или трудоустройства. Зарплаты и вакансии не показываются: они меняются, смотри их на официальных порталах.",
    test: "Пройти тест",
    route: "Мой маршрут",
    compare: "Сравнить профессии",
  },
  kz: {
    title: "Қарағандыдағы болашағым",
    intro: "Мектептен алғашқы жұмыс пен дамуға дейінгі жол. Жергілікті деректер ресми беттерден алынды — әрқайсысының дереккөзі көрсетілген.",
    direction: "Бағыт",
    skills: "Дағдылар",
    now: "Қазір не істеу керек",
    subjects: "Пәндер",
    local: "Қарағандыда қайда байқап көруге болады",
    education: "Қайда оқу керек",
    practice: "Практика",
    employers: "Мүмкін жұмыс берушілер",
    noEmployers: "Бұл бағыт бойынша жұмыс берушілер туралы ресми жергілікті дереккөз табылмады. Түлектер қайда жұмыс істейтінін ЖОО-дан сұра.",
    sources: "Дереккөздер",
    checked: "Тексерілді",
    noGuarantee: "Бұл бағдар ғана, оқуға түсуге немесе жұмысқа орналасуға кепілдік емес. Жалақы мен бос орындар көрсетілмейді: олар өзгереді, оларды ресми порталдардан қара.",
    test: "Тесттен өту",
    route: "Менің жоспарым",
    compare: "Мамандықтарды салыстыру",
  },
};

function Sources({ list, lang, label }) {
  if (!list?.length) return null;
  return (
    <ul className="v2-sources" aria-label={label}>
      {list.map((s) => (
        <li key={s.url}>
          <a href={s.url} target="_blank" rel="noopener noreferrer">
            {s.title}
            <ExternalLink size={12} aria-hidden="true" />
          </a>
          {s.date && <span> · {formatDate(s.date, lang)}</span>}
        </li>
      ))}
    </ul>
  );
}

export default function Future() {
  const { career } = useParams();
  const { lang, current, state } = useStore();
  const navigate = useNavigate();
  if (career && !careerById[career]) return <Navigate to="/future" replace />;
  const id = career ?? current;
  const t = T[lang];
  const f = future[id];
  const c = careerById[id];

  return (
    <div className="wrap page v2-future">
      <header className="op-heading">
        <div>
          <h1 className="page-title">{t.title}</h1>
          <p className="muted">{t.intro}</p>
        </div>
        <label className="road-select">
          {t.direction}
          <span>
            <select value={id} onChange={(e) => navigate("/future/" + e.target.value, { replace: true })}>
              {careers.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name[lang]}
                </option>
              ))}
            </select>
          </span>
        </label>
      </header>
      <div className="v2-future-role">
        <CareerIcon id={id} size={48} />
        <div>
          <small>{c.name[lang]}</small>
          <h2>{c.profession[lang]}</h2>
        </div>
      </div>
      <ol className="v2-stages">
        {STAGES.map((stage, i) => {
          const s = stageText[stage];
          const Icon = ICON[stage];
          return (
            <li key={stage} className="panel v2-stage">
              <div className="v2-stage-head">
                <span className="v2-stage-num" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <h2>
                  <small>{String(i + 1).padStart(2, "0")}</small>
                  {s.title[lang].toUpperCase()}
                </h2>
              </div>
              <p>
                <b>{t.skills}:</b> {stage === "school" ? c.skills.map((x) => x[lang]).join(", ") : s.skills[lang]}
              </p>
              <p>
                <b>{t.now}:</b> {s.now[lang]}
              </p>
              {stage === "school" && (
                <>
                  <p>
                    <b>{t.subjects}:</b> {f.school.subjects[lang]}
                  </p>
                  <Link className="btn small" to={state.finished ? "/roadmap" : "/assessment"}>
                    {state.finished ? t.route : t.test}
                    <ArrowRight size={16} />
                  </Link>
                </>
              )}
              {stage === "trial" && (
                <>
                  <h3>{t.local}</h3>
                  <ul className="v2-mini-list">
                    {f.trial.opps
                      .map((oid) => opportunityById[oid])
                      .filter(Boolean)
                      .map((o) => (
                        <li key={o.id}>
                          <Link to={"/opportunities/" + o.id + "?career=" + id} state={{ from: "/future/" + id }}>
                            {o.title[lang]}
                          </Link>
                          <small>{orgOf(o).short[lang]}</small>
                          <StatusBadge item={o} />
                        </li>
                      ))}
                  </ul>
                </>
              )}
              {stage === "education" && (
                <>
                  <h3>{t.education}</h3>
                  <p>{f.education.text[lang]}</p>
                  <p className="muted">{c.education[lang]}</p>
                  <Sources list={f.education.sources} lang={lang} label={t.sources} />
                </>
              )}
              {stage === "practice" && (
                <>
                  <h3>{t.practice}</h3>
                  <p>{f.practice.text[lang]}</p>
                  <Sources list={f.practice.sources} lang={lang} label={t.sources} />
                </>
              )}
              {stage === "job" && (
                <>
                  <h3>{t.employers}</h3>
                  <p>{f.employers.text ? f.employers.text[lang] : t.noEmployers}</p>
                  <Sources list={f.employers.sources} lang={lang} label={t.sources} />
                </>
              )}
            </li>
          );
        })}
      </ol>
      <p className="as-explainer muted">
        <Info size={17} aria-hidden="true" />
        {t.noGuarantee} {t.checked}: {formatDate(FUTURE_CHECKED, lang)}
      </p>
      <div className="v2-row-links">
        <Link className="btn" to={"/compare?a=" + id}>
          {t.compare}
          <ArrowRight size={18} />
        </Link>
        <Link className="btn primary" to="/roadmap">
          {t.route}
          <ArrowRight size={18} />
        </Link>
      </div>
    </div>
  );
}
