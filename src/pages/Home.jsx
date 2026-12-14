import { Suspense, lazy } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, CodeXml, GraduationCap, HeartPulse, MapPin } from "lucide-react";
import { useStore } from "../state/store.jsx";
import { common } from "../i18n/common.js";
import { careerById } from "../data/careers.js";
import { nextStep } from "../lib/journey.js";
import big from "../assets/karaganda.webp";
import small from "../assets/karaganda-small.webp";

const Discover = lazy(() => import("./Discover.jsx"));

const PINS = [
  { x: 24, y: 44, Icon: CodeXml, tone: "code", path: "/professions/it", name: careerById.it.name },
  { x: 55, y: 27, Icon: GraduationCap, tone: "edu", path: "/opportunities", name: { ru: "Возможности", kz: "Мүмкіндіктер" } },
  { x: 82, y: 52, Icon: BriefcaseBusiness, tone: "business", path: "/professions/business", name: careerById.business.name },
  { x: 45, y: 77, Icon: HeartPulse, tone: "heart", path: "/professions/medicine", name: careerById.medicine.name },
];

function CityScene() {
  const { lang } = useStore();
  return (
    <div className="city-scene" role="group" aria-label={common[lang].map}>
      <picture>
        <source media="(max-width:680px)" srcSet={small} />
        <img fetchPriority="high" alt="" width="1536" height="1024" src={big} />
      </picture>
      <svg className="city-trail" preserveAspectRatio="none" viewBox="0 0 900 600" aria-hidden="true">
        <path d="M92 597C96 490 290 540 405 462 S708 472 738 312 S582 42 495 162 S290 72 216 264" />
      </svg>
      {PINS.map(({ x, y, Icon, tone, path, name }) => (
        <Link key={tone} to={path} className={"city-pin pin-" + tone} aria-label={name[lang]} style={{ left: x + "%", top: y + "%" }}>
          <span className="pin-halo" />
          <span className="pin-head">
            <Icon strokeWidth={2.35} />
          </span>
          <span className="pin-label" aria-hidden="true">
            {name[lang]}
          </span>
        </Link>
      ))}
    </div>
  );
}

const STEP_LINKS = ["/assessment", "/professions", "/roadmap"];

export default function Home() {
  const { lang, state, current } = useStore();
  const s = common[lang];
  const step = nextStep(state, current, lang);
  const started = Object.keys(state.answers).length > 0;
  return (
    <div className="home">
      <section className="hero">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <div className="hero-city">
              <MapPin size={17} strokeWidth={2.3} />
              {s.city}
            </div>
            <h1>
              {s.headline.map((part, i) => (
                <span key={part} className={i === (lang === "ru" ? 2 : 1) ? "accent" : ""}>
                  {part}
                  {i < 2 ? " " : ""}
                </span>
              ))}
            </h1>
            <p>{s.lead}</p>
            {started && (
              <p className="v2-continue">
                <b>{step.badge}:</b> {step.title}
              </p>
            )}
            <div className="hero-links">
              <Link className="btn primary" to={step.to}>
                {started ? step.label : s.build}
                <ArrowRight size={20} strokeWidth={2.3} />
              </Link>
              <Link className="btn" to="/opportunities">
                {s.browse}
              </Link>
            </div>
          </div>
          <CityScene />
        </div>
      </section>
      <section className="wrap home-how">
        <h2>
          {s.how && s.how + " "}
          <span>QADAM</span>
          {s.howEnd}
        </h2>
        <div className="how-grid">
          {s.steps.map(([title, text], i) => (
            <Link key={i} className="how-step" to={STEP_LINKS[i]}>
              <span className="step-number">0{i + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
              <span className="step-art" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
      <Suspense fallback={null}>
        <Discover />
      </Suspense>
    </div>
  );
}
