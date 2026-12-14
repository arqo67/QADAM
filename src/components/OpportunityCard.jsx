import "../styles/opportunities.css";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { ArrowRight, BadgeCheck, Bookmark, CalendarClock, CircleAlert, CircleCheck, CircleHelp, Laptop, MapPin, Archive, MessageCircleQuestion, Repeat } from "lucide-react";
import { useStore } from "../state/store.jsx";
import { ot } from "../i18n/opps.js";
import { orgOf, actuality } from "../lib/catalog.js";
import CareerIcon from "./CareerIcon.jsx";

export function priceLabel(price, lang) {
  const d = ot[lang];
  if (price === null || price === undefined) return d.unknown;
  return price === 0 ? d.free : price.toLocaleString("ru-RU") + " ₸";
}

export function audienceLabel(o, lang) {
  const d = ot[lang];
  const parts = [];
  if (o.age) parts.push(o.age[0] === 0 ? (o.ageNote?.[lang] ?? `≤ ${o.age[1]} ${d.ageUnit}`) : `${o.age[0]}–${o.age[1]} ${d.ageUnit}`);
  if (o.grade) parts.push(o.grade[0] === o.grade[1] ? `${o.grade[0]} ${d.gradeUnit}` : `${o.grade[0]}–${o.grade[1]} ${d.gradesUnit}`);
  return parts.join(" · ");
}

const STATUS_ICON = { open: CircleCheck, consult: MessageCircleQuestion, recurring: Repeat, expected: CalendarClock, check: CircleHelp, closed: Archive };

export function StatusBadge({ item }) {
  const { lang } = useStore();
  const d = ot[lang];
  const a = actuality(item);
  const Icon = STATUS_ICON[a];
  return (
    <span className={"op-badge v2-status st-" + a} title={d.statusHint[a]}>
      <Icon size={16} aria-hidden="true" />
      {d.statuses[a]}
    </span>
  );
}

export function SaveButton({ item, compact }) {
  const { lang, state, toggleSave } = useStore();
  const d = ot[lang];
  const saved = state.saved.includes(item.id);
  const label = saved ? d.unsave : d.save;
  return (
    <button
      type="button"
      className={"op-save " + (compact ? "icon-only" : "btn small")}
      title={label}
      aria-label={label + " · " + item.title[lang]}
      aria-pressed={saved}
      onClick={() => toggleSave(item.id)}
    >
      <Bookmark size={20} fill={saved ? "currentColor" : "none"} />
      {!compact && (saved ? d.savedLabel : d.save)}
    </button>
  );
}

export default function OpportunityCard({ item, unknown = [] }) {
  const { lang, state, current, hasDirection } = useStore();
  const d = ot[lang];
  const loc = useLocation();
  const [params] = useSearchParams();
  const from = ["/saved", "/opportunities"].includes(loc.pathname) ? loc.pathname + loc.search : loc.pathname;
  const career = item.careers.find((c) => c === params.get("career")) ?? (hasDirection ? item.careers.find((c) => c === current) : undefined);
  const FormatIcon = item.format === "online" ? Laptop : MapPin;
  const org = orgOf(item);
  const audience = audienceLabel(item, lang);
  const status = state.actions[item.id]?.status;
  return (
    <article className="panel op-card">
      <div className="op-card-top">
        <CareerIcon id={career ?? item.careers[0]} size={48} />
        <StatusBadge item={item} />
        <SaveButton item={item} compact />
      </div>
      <div className="op-kind">{d.types[item.type]}</div>
      <h3>{item.title[lang]}</h3>
      <p>{org.short[lang]}</p>
      <div className="op-meta">
        <span>
          <FormatIcon size={16} aria-hidden="true" />
          {item.format ? d.formats[item.format] : d.unknown}
        </span>
        {audience && <span>{audience}</span>}
      </div>
      {unknown.length > 0 && (
        <p className="v2-unknown">
          <CircleAlert size={15} aria-hidden="true" />
          {d.unknownFiltered}
          {unknown.map((u) => d.unknownCond[u]).join(", ")}
        </p>
      )}
      {status && status !== "saved" && <p className="v2-mystatus">{d.st[status]}</p>}
      <div className="op-card-foot">
        <span>{priceLabel(item.price, lang)}</span>
        <Link to={"/opportunities/" + item.id + (career ? "?career=" + career : "")} state={{ from }} aria-label={d.detailsFor + " «" + item.title[lang] + "»"}>
          {d.details}
          <ArrowRight size={17} />
        </Link>
      </div>
    </article>
  );
}
