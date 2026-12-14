import { Link } from "react-router-dom";
import { ArrowRight, Compass, MapPinned, Route, Target, Users } from "lucide-react";
import { useStore } from "../state/store.jsx";
import { link } from "../config.js";

const A = {
  ru: {
    title: "О проекте",
    lead:
      "QADAM — образовательная платформа, созданная школьниками Караганды, которая помогает молодым людям определить свои профессиональные интересы, попробовать разные профессии и открыть реальные возможности родного города.",
    missionTitle: "Наша миссия",
    mission: "Сделать профессиональные возможности Караганды доступными и понятными каждому школьнику.",
    howTitle: "Как это работает",
    how: [
      ["Тест", "12 вопросов о твоих интересах, навыках и условиях. Результат объясняется по твоим ответам."],
      ["Симуляторы", "Короткие практические задания по шести направлениям: можно попробовать работу на вкус."],
      ["Возможности", "Проверенные программы, консультации и мероприятия организаций Караганды с официальными источниками."],
      ["Действие", "Готовое обращение к организации, которое ты отправляешь сам, и трекер результата."],
    ],
    teamTitle: "Команда",
    team: [
      ["Аркас", "Product Lead & Project Manager"],
      ["Ильяс", "Full-Stack Developer"],
      ["Илиас", "UI/UX Designer"],
      ["Артём", "Research & Data Analyst"],
      ["Султан", "Marketing & QA"],
    ],
    hackathon: "Проект создан для трека хакатона «Остаться значит выбрать».",
    links: "Ссылки проекта",
    start: "Пройти тест",
    privacy: "Как мы обращаемся с данными",
  },
  kz: {
    title: "Жоба туралы",
    lead:
      "QADAM — Қарағанды оқушылары құрған білім беру платформасы. Ол жастарға кәсіби қызығушылықтарын анықтауға, түрлі мамандықтарды байқап көруге және туған қаласының нақты мүмкіндіктерін ашуға көмектеседі.",
    missionTitle: "Біздің миссиямыз",
    mission: "Қарағандының кәсіби мүмкіндіктерін әр оқушыға қолжетімді әрі түсінікті ету.",
    howTitle: "Қалай жұмыс істейді",
    how: [
      ["Тест", "Қызығушылықтарың, дағдыларың мен жағдайың туралы 12 сұрақ. Нәтиже сенің жауаптарың бойынша түсіндіріледі."],
      ["Симуляторлар", "Алты бағыт бойынша қысқа практикалық тапсырмалар: жұмысты байқап көруге болады."],
      ["Мүмкіндіктер", "Қарағанды ұйымдарының ресми дереккөздері бар тексерілген бағдарламалары, кеңестері мен іс-шаралары."],
      ["Әрекет", "Ұйымға дайын хабарлама — оны өзің жібересің — және нәтижені қадағалау."],
    ],
    teamTitle: "Команда",
    team: [
      ["Аркас", "Product Lead & Project Manager"],
      ["Ильяс", "Full-Stack Developer"],
      ["Илиас", "UI/UX Designer"],
      ["Артём", "Research & Data Analyst"],
      ["Султан", "Marketing & QA"],
    ],
    hackathon: "Жоба «Қалу — таңдау» хакатон трегіне арналып жасалды.",
    links: "Жоба сілтемелері",
    start: "Тестті өту",
    privacy: "Деректермен қалай жұмыс істейміз",
  },
};

const ICONS = [Target, Compass, MapPinned, Route];

export default function About() {
  const { lang } = useStore();
  const t = A[lang];
  const links = [
    ["Instagram", link("instagram")],
    ["GitHub", link("github")],
  ].filter(([, u]) => u);
  return (
    <div className="wrap page v2-about">
      <h1 className="page-title">{t.title}</h1>
      <p className="v2-lead">{t.lead}</p>
      <section className="panel v2-mission">
        <h2>{t.missionTitle}</h2>
        <p>{t.mission}</p>
      </section>
      <h2 className="v2-h2">{t.howTitle}</h2>
      <ol className="v2-how">
        {t.how.map(([h, p], i) => {
          const Icon = ICONS[i];
          return (
            <li key={h} className="panel">
              <Icon size={22} aria-hidden="true" />
              <h3>{h}</h3>
              <p>{p}</p>
            </li>
          );
        })}
      </ol>
      <h2 className="v2-h2">
        <Users size={20} aria-hidden="true" /> {t.teamTitle}
      </h2>
      <ul className="v2-team">
        {t.team.map(([name, role]) => (
          <li key={name} className="panel">
            <span className="v2-avatar" aria-hidden="true">
              {name[0]}
            </span>
            <b>{name}</b>
            <span>{role}</span>
          </li>
        ))}
      </ul>
      <p className="muted">{t.hackathon}</p>
      {links.length > 0 && (
        <p className="v2-about-links">
          <span>{t.links}:</span>
          {links.map(([n, u]) => (
            <a key={n} href={u} target="_blank" rel="noopener noreferrer">
              {n}
            </a>
          ))}
        </p>
      )}
      <div className="v2-row-links">
        <Link className="btn primary" to="/assessment">
          {t.start}
          <ArrowRight size={18} />
        </Link>
        <Link className="btn" to="/privacy">
          {t.privacy}
        </Link>
      </div>
    </div>
  );
}
