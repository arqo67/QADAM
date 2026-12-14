import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChevronRight, CircleCheck, Flag, Route, Sparkles, Target, Telescope } from "lucide-react";
import { useStore } from "../state/store.jsx";
import { common } from "../i18n/common.js";
import { careers, careerById } from "../data/careers.js";
import { challenges } from "../data/challenges.js";
import { simulations } from "../data/simulations.js";
import { buildRoadmap, PERIODS } from "../data/roadmap.js";
import { recommend } from "../lib/recommend.js";
import CareerIcon from "../components/CareerIcon.jsx";
import OpportunityCard from "../components/OpportunityCard.jsx";

const futureText = {
  ru: ["Моё будущее в Караганде", "Школа → профпроба → образование → практика → первая работа: что можно сделать на каждом этапе в своём городе.", "Открыть путь"],
  kz: ["Қарағандыдағы болашағым", "Мектеп → кәсіби сынама → білім → практика → алғашқы жұмыс: әр кезеңде өз қалаңда не істеуге болады.", "Жолды ашу"],
};

export default function Discover() {
  const { lang, current, state, prefs, results } = useStore();
  const s = common[lang];
  const [field, setField] = useState(current);
  const ch = challenges[field];
  const previewRef = useRef(null);

  function pick(id) {
    setField(id);
    const el = previewRef.current;
    if (el && el.getBoundingClientRect().top > window.innerHeight - 240) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ block: "start", behavior: reduce ? "instant" : "smooth" });
    }
  }

  const nearby = useMemo(
    () => recommend({ prefs, results, current, answers: state.answers, goal: state.goal, ratings: state.challenges }, undefined, 3).filter((r) => r.actual).map((r) => r.item),
    [prefs, results, current, state.answers, state.goal, state.challenges],
  );
  const plan = buildRoadmap(current, prefs, { state });
  const preview = PERIODS.map((p) => plan.find((x) => x.period === p));

  return (
    <>
      <section className="discover-block">
        <div className="wrap">
          <div className="home-heading">
            <div>
              <h2>{s.explore}</h2>
              <p>{s.exploreDesc}</p>
            </div>
            <Link className="home-more" to="/professions">
              {s.more}
              <ArrowRight size={18} />
            </Link>
          </div>
          <div className="home-fields">
            {careers.map((c) => (
              <button key={c.id} type="button" aria-pressed={field === c.id} aria-controls="preview" onClick={() => pick(c.id)}>
                <CareerIcon id={c.id} size={44} />
                {c.name[lang]}
                <ChevronRight size={18} />
              </button>
            ))}
          </div>
          <div className="sim-preview" id="preview" ref={previewRef}>
            <div className="sim-intro">
              <div className="eyebrow">
                <Sparkles size={16} />
                {s.sample}
              </div>
              <h2>{s.simulate}</h2>
              <p>{careerById[field].description[lang]}</p>
              <Link to={"/professions/" + field} className="btn primary">
                {s.run}
                <ArrowRight size={18} />
              </Link>
            </div>
            <div className="sim-task" aria-live="polite" key={field}>
              <div>
                <CareerIcon id={field} size={40} />
                {careerById[field].profession[lang]}
              </div>
              <h3>{simulations[field].title[lang]}</h3>
              <p>{ch.situation[lang]}</p>
              <strong>{ch.task[lang]}</strong>
            </div>
          </div>
        </div>
      </section>
      {nearby.length > 0 && (
        <section className="nearby wrap">
          <div className="home-heading">
            <h2>{s.localTitle}</h2>
            <Link className="home-more" to="/opportunities">
              {s.all}
              <ArrowRight size={18} />
            </Link>
          </div>
          <div className="nearby-grid">
            {nearby.map((o) => (
              <OpportunityCard key={o.id} item={o} />
            ))}
          </div>
          <p className="v2-note">{s.sourcesNote}</p>
        </section>
      )}
      <section className="wrap home-road">
        <div>
          <Route size={30} />
          <h2>{s.routeTitle}</h2>
          <p>{s.routeDesc}</p>
          <Link className="btn" to="/roadmap">
            {s.next}
            <ArrowUpRight size={19} />
          </Link>
        </div>
        <div className="home-plan">
          <h3>
            {!state.finished && !state.direction && s.routeExample + " · "}
            {careerById[current].profession[lang]}
          </h3>
          {preview.map((task, i) => {
            const done = task.auto || state.tasks[current]?.includes(task.id);
            const Icon = done ? CircleCheck : i === 2 ? Flag : i === 1 ? Route : Target;
            return (
              <div key={task.id}>
                <span>
                  <Icon size={18} />
                </span>
                <div>
                  <small>{[s.today, s.week, s.month][i]}</small>
                  {task.title[lang]}
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <section className="wrap v2-future-teaser">
        <Telescope size={28} aria-hidden="true" />
        <div>
          <h2>{futureText[lang][0]}</h2>
          <p>{futureText[lang][1]}</p>
        </div>
        <Link className="btn" to={"/future/" + current}>
          {futureText[lang][2]}
          <ArrowRight size={18} />
        </Link>
      </section>
      <section className="wrap home-cta">
        <h2>{s.start}</h2>
        <p>{s.startDesc}</p>
        <Link className="btn primary" to="/assessment">
          {state.finished ? s.results : s.test}
          <ArrowRight size={20} />
        </Link>
      </section>
    </>
  );
}
