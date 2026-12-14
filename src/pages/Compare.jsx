import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, CircleCheck, Info } from "lucide-react";
import { useStore } from "../state/store.jsx";
import { simResult, isSolved } from "../data/simulations.js";
import { careers, careerById } from "../data/careers.js";
import { opportunities } from "../data/opportunities.js";
import { isActual } from "../lib/catalog.js";
import CareerIcon from "../components/CareerIcon.jsx";

const T = {
  ru: {
    title: "Сравнить две профессии",
    intro: "Выбери два направления и сравни их по обязанностям, навыкам, предметам и возможностям в Караганде.",
    first: "Первое направление",
    second: "Второе направление",
    rows: {
      duties: "Обязанности",
      skills: "Навыки",
      subjects: "Школьные предметы",
      education: "Требования к образованию",
      duration: "Срок обучения",
      opps: "Возможности в Караганде",
      sim: "Результат симулятора",
      match: "Совпадение с интересами",
      next: "Следующий шаг",
    },
    duration: "Зависит от программы — уточни в приёмной комиссии",
    actual: "актуальных",
    total: "всего в каталоге",
    solved: "Решено",
    notSolved: "Не решено",
    attempts: "попыток",
    notTried: "Ещё не пробовал(а)",
    try: "Попробовать",
    noTest: "Пройди тест, чтобы увидеть",
    choose: "Выбрать это направление",
    chosen: "Твоё направление",
    note: "Процент совпадения — ориентир по ответам теста, а не прогноз успеха.",
    same: "Выбери два разных направления.",
  },
  kz: {
    title: "Екі мамандықты салыстыру",
    intro: "Екі бағытты таңдап, оларды міндеттері, дағдылары, пәндері және Қарағандыдағы мүмкіндіктері бойынша салыстыр.",
    first: "Бірінші бағыт",
    second: "Екінші бағыт",
    rows: {
      duties: "Міндеттері",
      skills: "Дағдылар",
      subjects: "Мектеп пәндері",
      education: "Білімге қойылатын талаптар",
      duration: "Оқу мерзімі",
      opps: "Қарағандыдағы мүмкіндіктер",
      sim: "Симулятор нәтижесі",
      match: "Қызығушылыққа сәйкестігі",
      next: "Келесі қадам",
    },
    duration: "Бағдарламаға байланысты — қабылдау комиссиясынан нақтыла",
    actual: "өзекті",
    total: "каталогта барлығы",
    solved: "Шешілді",
    notSolved: "Шешілмеді",
    attempts: "талпыныс",
    notTried: "Әлі байқап көрмедің",
    try: "Байқап көру",
    noTest: "Көру үшін тесттен өт",
    choose: "Осы бағытты таңдау",
    chosen: "Сенің бағытың",
    note: "Сәйкестік пайызы — тест жауаптары бойынша бағдар, табысты болжау емес.",
    same: "Екі түрлі бағытты таңда.",
  },
};

const ROWS = ["duties", "skills", "subjects", "education", "duration", "opps", "sim", "match", "next"];

export default function Compare() {
  const { lang, state, results, current, update, hasDirection } = useStore();
  const t = T[lang];
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const valid = (x) => (careerById[x] ? x : null);
  const a = valid(params.get("a")) ?? current;
  const b = valid(params.get("b")) ?? (results.find((r) => r.id !== a)?.id ?? careers.find((c) => c.id !== a).id);
  const pair = [a, b];

  function set(key, value) {
    const next = new URLSearchParams(params);
    next.set("a", a);
    next.set("b", b);
    next.set(key, value);
    setParams(next, { replace: true });
  }

  function choose(id) {
    update({ direction: id });
    navigate("/roadmap");
  }

  function cell(id, row) {
    const c = careerById[id];
    switch (row) {
      case "duties":
        return (
          <ul>
            {c.duties.map((x) => (
              <li key={x.ru}>{x[lang]}</li>
            ))}
          </ul>
        );
      case "skills":
        return c.skills.map((x) => x[lang]).join(", ");
      case "subjects":
        return c.subjects.map((x) => x[lang]).join(", ");
      case "education":
        return c.education[lang];
      case "duration":
        return <span className="v2-unknown-dd">{t.duration}</span>;
      case "opps": {
        const list = opportunities.filter((o) => o.careers.includes(id));
        return (
          <Link to={"/opportunities?career=" + id}>
            {list.filter(isActual).length} {t.actual} · {list.length} {t.total}
          </Link>
        );
      }
      case "sim": {
        const ch = simResult(state.challenges[id]);
        return ch ? (
          <span>
            {isSolved(state.challenges[id]) ? (
              <>
                <CircleCheck size={15} aria-hidden="true" /> {t.solved}
              </>
            ) : (
              t.notSolved
            )}{" "}
            · {ch.score}/{ch.max} · {ch.attempts} {t.attempts}
            {ch.rating ? ` · ${ch.rating}/5` : ""}
          </span>
        ) : (
          <Link to={"/professions/" + id}>
            {t.notTried} — {t.try}
          </Link>
        );
      }
      case "match": {
        const r = results.find((x) => x.id === id);
        return r ? r.score + "%" : <Link to="/assessment">{t.noTest}</Link>;
      }
      case "next":
        return c.nextStep[lang];
      default:
        return null;
    }
  }

  const chooseButton = (id) =>
    hasDirection && current === id ? (
      <span className="v2-chosen">
        <CircleCheck size={16} aria-hidden="true" /> {t.chosen}
      </span>
    ) : (
      <button type="button" className="btn primary small" onClick={() => choose(id)}>
        {t.choose}
        <ArrowRight size={16} />
      </button>
    );

  return (
    <div className="wrap page v2-compare">
      <h1 className="page-title">{t.title}</h1>
      <p className="muted">{t.intro}</p>
      <div className="v2-compare-pickers">
        {[
          ["a", t.first, a],
          ["b", t.second, b],
        ].map(([key, label, value]) => (
          <label key={key} className="road-select">
            {label}
            <span>
              <select value={value} onChange={(e) => set(key, e.target.value)}>
                {careers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name[lang]}
                  </option>
                ))}
              </select>
            </span>
          </label>
        ))}
      </div>
      {a === b ? (
        <p className="as-alert" role="alert">
          {t.same}
        </p>
      ) : (
        <>
          <div className="v2-compare-table-wrap">
            <table className="v2-compare-table">
              <thead>
                <tr>
                  <td />
                  {pair.map((id) => (
                    <th key={id} scope="col">
                      <CareerIcon id={id} size={36} />
                      <span>{careerById[id].profession[lang]}</span>
                      <small>{careerById[id].name[lang]}</small>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROWS.map((row) => (
                  <tr key={row}>
                    <th scope="row">{t.rows[row]}</th>
                    {pair.map((id) => (
                      <td key={id}>{cell(id, row)}</td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td />
                  {pair.map((id) => (
                    <td key={id}>{chooseButton(id)}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <div className="v2-compare-cards">
            {pair.map((id) => (
              <article key={id} className="panel">
                <div className="v2-future-role">
                  <CareerIcon id={id} size={40} />
                  <div>
                    <small>{careerById[id].name[lang]}</small>
                    <h2>{careerById[id].profession[lang]}</h2>
                  </div>
                </div>
                <dl>
                  {ROWS.map((row) => (
                    <div key={row}>
                      <dt>{t.rows[row]}</dt>
                      <dd>{cell(id, row)}</dd>
                    </div>
                  ))}
                </dl>
                {chooseButton(id)}
              </article>
            ))}
          </div>
        </>
      )}
      <p className="as-explainer muted">
        <Info size={17} aria-hidden="true" />
        {t.note}
      </p>
    </div>
  );
}
