import { Component, Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, Bookmark, LayoutList, Map as MapIcon, RotateCcw, Search, SearchX, SlidersHorizontal, X, LoaderCircle, CircleAlert } from "lucide-react";
import { useStore } from "../state/store.jsx";
import { ot } from "../i18n/opps.js";
import { opportunities, opportunityById, OPPORTUNITY_TYPES } from "../data/opportunities.js";
import { careers } from "../data/careers.js";
import {
  AGES,
  BUDGETS,
  FILTER_KEYS,
  FORMATS,
  GRADES,
  ACTUALITY,
  actuality,
  facetCounts,
  filterCatalog,
  fitsFormat,
  relevanceScorer,
  sortCatalog,
  unknownFor,
  coordsOf,
} from "../lib/catalog.js";
import { personalScorer } from "../lib/recommend.js";
import { readJSON, writeJSON, isObj } from "../lib/storage.js";
import OpportunityCard from "../components/OpportunityCard.jsx";
import OpportunityDetails from "./OpportunityDetails.jsx";

const MapView = lazy(() => import("../components/MapView.jsx"));
export const CATALOG_KEY = "qadam.catalog.v1";
const PERSISTED = [...FILTER_KEYS, "strict", "sort", "view"];

export default function Opportunities({ savedOnly = false }) {
  const { id } = useParams();
  const { lang } = useStore();
  if (!id) return <Catalog key={String(savedOnly)} savedOnly={savedOnly} />;
  const item = opportunityById[id];
  const d = ot[lang];
  if (!item)
    return (
      <div className="wrap page op-empty">
        <SearchX size={36} />
        <h1 className="page-title">{d.notFound}</h1>
        <p>{d.notFoundHint}</p>
        <Link to="/opportunities" className="btn primary">
          {d.browse}
        </Link>
      </div>
    );
  return <OpportunityDetails key={id} item={item} />;
}

/** Restores the last filters when the catalog is opened without parameters. */
function useCatalogParams(savedOnly) {
  const [params, setParams] = useSearchParams();
  const restored = useRef(false);
  useEffect(() => {
    if (restored.current || savedOnly) return;
    restored.current = true;
    if ([...params.keys()].length) return;
    const stored = readJSON(CATALOG_KEY);
    if (!isObj(stored)) return;
    const next = new URLSearchParams();
    for (const k of PERSISTED) if (typeof stored[k] === "string" && stored[k]) next.set(k, stored[k]);
    if ([...next.keys()].length) setParams(next, { replace: true });
  }, [params, savedOnly, setParams]);
  useEffect(() => {
    if (savedOnly || !restored.current) return;
    writeJSON(CATALOG_KEY, Object.fromEntries(PERSISTED.map((k) => [k, params.get(k) || ""])));
  }, [params, savedOnly]);
  return [params, setParams];
}

function Catalog({ savedOnly }) {
  const store = useStore();
  const { lang, state, prefs, results, current, hasDirection } = store;
  const d = ot[lang];
  const [params, setParams] = useCatalogParams(savedOnly);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const searchRef = useRef(null);
  const get = (k) => params.get(k) || "";
  const f = Object.fromEntries([...PERSISTED].map((k) => [k, get(k)]));
  const view = f.view === "map" && !savedOnly ? "map" : "list";

  const savedItems = opportunities.filter((o) => state.saved.includes(o.id));
  const base = savedOnly ? savedItems : opportunities;
  const emptySaved = savedOnly && !base.length;

  const personal = useMemo(
    () => (hasDirection ? personalScorer({ prefs, results, current, answers: state.answers, goal: state.goal, ratings: state.challenges }) : null),
    [hasDirection, prefs, results, current, state.answers, state.goal, state.challenges],
  );

  const list = useMemo(() => {
    const filtered = filterCatalog(base, savedOnly ? { ...f, status: f.status || "all" } : f, ot);
    return sortCatalog(filtered, f.sort || "relevance", lang, relevanceScorer(f, personal));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, params, lang, personal, savedOnly]);

  const active = ["career", "type", "format", "age", "grade", "budget", "free", "strict", "status"].filter((k) => f[k]).length + (f.q ? 1 : 0);

  function set(key, value) {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    setParams(next, { replace: true, preventScrollReset: true });
  }
  function reset() {
    const next = new URLSearchParams();
    if (f.sort) next.set("sort", f.sort);
    if (f.view) next.set("view", f.view);
    setParams(next, { replace: true, preventScrollReset: true });
  }

  // Facet counts: show how many items each option would give (with the other filters applied).
  const typeCounts = facetCounts(f, "type", OPPORTUNITY_TYPES, ot, (o, v) => o.type === v);
  const careerCounts = facetCounts(f, "career", careers.map((c) => c.id), ot, (o, v) => o.careers.includes(v));
  const formatCounts = facetCounts(f, "format", FORMATS, ot, (o, v) => fitsFormat(o, v) !== false);
  const statusCounts = facetCounts(f, "status", ACTUALITY, ot, (o, v) => v === "all" || (v === "actual" ? actuality(o) !== "closed" : actuality(o) === v));
  const typesWithRecords = OPPORTUNITY_TYPES.filter((t) => opportunities.some((o) => o.type === t));

  function select(key, label, options, anyLabel = d.any) {
    return (
      <label className={"op-select op-" + (key === "status" ? "actuality" : key)}>
        <span>{label}</span>
        <select value={get(key)} onChange={(e) => set(key, e.target.value)}>
          {anyLabel !== null && <option value="">{anyLabel}</option>}
          {options.map(([v, text, count]) => (
            <option key={v} value={v} disabled={count === 0 && get(key) !== v}>
              {text}
              {count !== undefined ? ` (${count})` : ""}
            </option>
          ))}
        </select>
      </label>
    );
  }

  const emptyTips = ["q", "career", "type", "format", "free", "budget", "age", "grade", "strict"].filter((k) => f[k]);
  if (f.status && f.status !== "all") emptyTips.push("status");

  return (
    <div className="wrap page op-page">
      <div className="op-heading">
        <div>
          <h1 className="page-title">{savedOnly ? d.saved : d.title}</h1>
          <p className="muted">{savedOnly ? d.savedIntro : d.intro}</p>
        </div>
        {savedOnly ? (
          !emptySaved && (
            <Link to="/opportunities" className="btn">
              {d.browse}
              <ArrowRight size={18} />
            </Link>
          )
        ) : (
          <Link to="/saved" className="btn">
            <Bookmark size={18} />
            {d.saved}
            <span>{savedItems.length}</span>
          </Link>
        )}
      </div>
      {!emptySaved && (
        <>
          <div className="op-tools panel">
            <div className="op-query">
              <label className="op-search">
                <Search size={20} aria-hidden="true" />
                <input ref={searchRef} type="search" value={f.q} aria-label={d.search} placeholder={d.search} onChange={(e) => set("q", e.target.value)} />
              </label>
              {f.q && (
                <button
                  className="op-clear"
                  type="button"
                  aria-label={d.clearSearch}
                  onClick={() => {
                    set("q", "");
                    searchRef.current?.focus();
                  }}
                >
                  <X size={18} />
                </button>
              )}
            </div>
            <button type="button" className="btn op-toggle" aria-expanded={filtersOpen} aria-controls="op-filters" onClick={() => setFiltersOpen(!filtersOpen)}>
              <SlidersHorizontal size={18} />
              {d.filter}
              {active > 0 && " (" + active + ")"}
            </button>
            <div id="op-filters" className={"v2-filters " + (filtersOpen ? "expanded" : "")}>
              {select("career", d.category, careers.map((c) => [c.id, c.name[lang], careerCounts[c.id]]), d.all)}
              {select("type", d.type, typesWithRecords.map((t) => [t, d.types[t], typeCounts[t]]))}
              {select("format", d.format, FORMATS.map((v) => [v, d.formats[v], formatCounts[v]]))}
              {select("age", d.age, AGES.map((a) => [a, a === "18" ? "18+ " + d.ageUnit : a + " " + d.ageUnit]))}
              {select("grade", d.grade, GRADES.map((g) => [g, g + " " + d.gradeUnit]))}
              {select("budget", d.budget, BUDGETS.map((b) => [b, d.upTo + " " + Number(b).toLocaleString("ru-RU") + " ₸"]), d.noLimit)}
              {!savedOnly &&
                select(
                  "status",
                  d.actuality,
                  ACTUALITY.filter((v) => v !== "actual").map((v) => [v, d.statuses[v], statusCounts[v]]),
                  d.statuses.actual + ` (${statusCounts.actual})`,
                )}
              <div className="op-controls v2-checks">
                <label>
                  <input type="checkbox" checked={f.free === "1"} onChange={(e) => set("free", e.target.checked ? "1" : "")} />
                  {d.freeOnly}
                </label>
                <label>
                  <input type="checkbox" checked={f.strict === "1"} onChange={(e) => set("strict", e.target.checked ? "1" : "")} />
                  {d.strict}
                </label>
                <button type="button" onClick={reset} disabled={!active}>
                  <RotateCcw size={15} />
                  {d.reset}
                </button>
              </div>
            </div>
          </div>
          <div className="op-results">
            <span role="status" aria-live="polite">
              {d.found} · {list.length}
            </span>
            <div className="v2-results-tools">
              {select(
                "sort",
                d.sort,
                [
                  ["price", d.byPrice],
                  ["deadline", d.byDeadline],
                  ["title", d.byTitle],
                ],
                d.recommended,
              )}
              {!savedOnly && (
                <div className="v2-view" role="group" aria-label={d.viewMode}>
                  <button type="button" aria-pressed={view === "list"} onClick={() => set("view", "")}>
                    <LayoutList size={17} aria-hidden="true" />
                    {d.list}
                  </button>
                  <button type="button" aria-pressed={view === "map"} onClick={() => set("view", "map")}>
                    <MapIcon size={17} aria-hidden="true" />
                    {d.map}
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}
      {view === "map" && list.length > 0 && <MapPanel items={list} />}
      {list.length > 0 ? (
        view === "list" && (
          <div className="op-grid">
            {list.map((o) => (
              <OpportunityCard key={o.id} item={o} unknown={unknownFor(o, f)} />
            ))}
          </div>
        )
      ) : (
        <div className="panel op-empty">
          {emptySaved ? <Bookmark size={34} /> : <SearchX size={34} />}
          <h2>{emptySaved ? d.emptySaved : d.noResults}</h2>
          {emptySaved ? (
            <>
              <p>{d.emptySavedHint}</p>
              <Link className="btn primary" to="/opportunities">
                {d.browse}
                <ArrowRight size={18} />
              </Link>
            </>
          ) : (
            <>
              {emptyTips.length > 0 && (
                <div className="v2-empty-tips">
                  <p>{d.emptyWays}</p>
                  <ul>
                    {emptyTips.map((k) => (
                      <li key={k}>
                        <button type="button" className="v2-link" onClick={() => set(k, "")}>
                          {d.emptyTips[k]}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <button type="button" className="btn" onClick={reset}>
                {d.reset}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/** Lazy map with its own error boundary: if Leaflet or tiles fail, the list still works. */
function MapPanel({ items }) {
  const { lang } = useStore();
  const d = ot[lang];
  const [attempt, setAttempt] = useState(0);
  const onMap = items.filter((o) => coordsOf(o));
  return (
    <section className="v2-map-wrap" aria-label={d.map}>
      <MapBoundary key={attempt} d={d} onRetry={() => setAttempt(attempt + 1)}>
        <Suspense
          fallback={
            <div className="v2-map v2-map-loading" role="status">
              <LoaderCircle className="animate-spin" />
              {d.mapLoading}
            </div>
          }
        >
          <MapView items={onMap} lang={lang} />
        </Suspense>
      </MapBoundary>
      <p className="v2-note">
        {d.mapCount}: {onMap.length} · {items.length - onMap.length} {d.mapHidden}. {d.mapNote}
      </p>
      {items.length > onMap.length && (
        <>
          <h2 className="v2-subtitle">{d.mapUnavailable}</h2>
          <div className="op-grid v2-map-list">
            {items
              .filter((o) => !coordsOf(o))
              .map((o) => (
                <OpportunityCard key={o.id} item={o} />
              ))}
          </div>
        </>
      )}
    </section>
  );
}

class MapBoundary extends Component {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  componentDidCatch(e) {
    console.warn("Map failed", e);
  }
  render() {
    if (!this.state.error) return this.props.children;
    const { d, onRetry } = this.props;
    return (
      <div className="v2-map v2-map-error" role="alert">
        <CircleAlert size={28} />
        <p>{d.mapError}</p>
        <button type="button" className="btn small" onClick={onRetry}>
          {d.mapRetry}
        </button>
      </div>
    );
  }
}
