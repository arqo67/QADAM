import { Component, Suspense, useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { ArrowRight, Bookmark, Compass, House, LoaderCircle, Map, Menu, Route, Telescope, X, Scale } from "lucide-react";
import { useStore } from "../state/store.jsx";
import { common } from "../i18n/common.js";
import { link } from "../config.js";
import { ExternalGuard, NetworkNotice, OutcomePrompt } from "./Global.jsx";

export function Logo() {
  return (
    <Link className="logo" to="/">
      <img src="./qadam.svg" alt="" width="40" height="40" />
      QADAM
    </Link>
  );
}

const NAV = [
  ["/", "home", House],
  ["/opportunities", "opportunities", Map],
  ["/professions", "professions", Compass],
  ["/progress", "progress", Route],
];
const PROGRESS_PATHS = ["/roadmap", "/saved"];

function Header() {
  const { state, lang, update } = useStore();
  const s = common[lang];
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  const headerRef = useRef(null);
  const cta = state.finished ? s.results : Object.keys(state.answers).length > 0 ? s.resume : s.test;

  useEffect(() => {
    if (!open) return;
    const outside = (e) => headerRef.current?.contains(e.target) || setOpen(false);
    const esc = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", esc);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", esc);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);

  const links = (extra = false) =>
    NAV.map(([to, key, Icon]) => (
      <NavLink
        key={to}
        to={to}
        end={to === "/"}
        className={({ isActive }) => (isActive || (key === "progress" && PROGRESS_PATHS.includes(pathname)) ? "selected" : "")}
      >
        <Icon size={21} />
        {s[key]}
      </NavLink>
    )).concat(
      extra
        ? []
        : [
            <NavLink key="/future" to="/future" className={({ isActive }) => (isActive ? "selected" : "")}>
              <Telescope size={21} />
              {s.future}
            </NavLink>,
          ],
    );

  return (
    <>
      <a
        className="skip-link"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("content")?.focus();
        }}
      >
        {s.skip}
      </a>
      <header className="main-header" ref={headerRef} onClick={(e) => e.target.closest("a") && setOpen(false)}>
        <div className="wrap header-row">
          <Logo />
          <nav aria-label={s.nav} className="desktop-nav">
            {links()}
          </nav>
          <div className="header-tools">
            <div className="language" role="group" aria-label={s.lang}>
              {["ru", "kz"].map((l) => (
                <button key={l} type="button" aria-pressed={l === lang} onClick={() => update({ lang: l })} lang={l === "ru" ? "ru" : "kk"}>
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <Link className="btn primary start-test" to="/assessment">
              {cta}
              <ArrowRight size={17} strokeWidth={2.25} />
            </Link>
            <button
              ref={toggleRef}
              type="button"
              className="menu-toggle"
              onClick={() => setOpen(!open)}
              aria-controls="mobile-menu"
              aria-expanded={open}
              aria-label={open ? s.close : s.menu}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        <nav hidden={!open} id="mobile-menu" className="mobile-menu" aria-label={s.menu}>
          {links()}
          <NavLink to="/roadmap">
            <Route size={21} />
            {s.roadmap}
          </NavLink>
          <NavLink to="/saved">
            <Bookmark size={21} />
            {s.saved}
          </NavLink>
          <NavLink to="/compare">
            <Scale size={21} />
            {s.compare}
          </NavLink>
          <Link className="btn primary" to="/assessment">
            {cta}
            <ArrowRight size={18} />
          </Link>
        </nav>
      </header>
      <nav className="bottom-nav" aria-label={s.nav}>
        {links(true)}
      </nav>
    </>
  );
}

const TITLES = {
  "/assessment": "assessment",
  "/roadmap": "roadmap",
  "/saved": "savedLabel",
  "/future": "future",
  "/compare": "compare",
  "/opportunities": "opportunities",
  "/professions": "professions",
  "/progress": "progress",
  "/about": "about",
  "/privacy": "privacy",
};

export default function Layout() {
  const { lang, storageFailed } = useStore();
  const s = common[lang];
  const { pathname } = useLocation();

  useEffect(() => {
    const key = TITLES["/" + pathname.split("/")[1]];
    document.title = (pathname === "/" ? s.headline.join(" ") : key ? s[key] : s.error) + " · QADAM";
  }, [s, pathname]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    document.getElementById("content")?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <>
      <Header key={pathname} />
      <NetworkNotice />
      {storageFailed && (
        <p className="v2-storage-alert" role="alert">
          {s.noStorage}
        </p>
      )}
      <main id="content" tabIndex={-1}>
        <RouteBoundary key={pathname} lang={lang}>
          <Suspense
            fallback={
              <div className="route-loading" role="status">
                <LoaderCircle className="animate-spin" />
                {s.loading}
              </div>
            }
          >
            <div className="route-view">
              <Outlet />
            </div>
          </Suspense>
        </RouteBoundary>
      </main>
      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-top">
            <div>
              <Logo />
              <p>{s.foot}</p>
            </div>
            <nav aria-label={s.sections}>
              <Link to="/opportunities">{s.opportunities}</Link>
              <Link to="/professions">{s.professions}</Link>
              <Link to="/assessment">{s.assessment}</Link>
              <Link to="/roadmap">{s.roadmap}</Link>
              <Link to="/future">{s.future}</Link>
              <Link to="/compare">{s.compare}</Link>
            </nav>
            <nav aria-label={s.project}>
              <Link to="/about">{s.about}</Link>
              <Link to="/privacy">{s.privacy}</Link>
              {link("feedbackForm") && (
                <a href={link("feedbackForm")} target="_blank" rel="noopener noreferrer">
                  {s.feedback}
                </a>
              )}
              {link("instagram") && (
                <a href={link("instagram")} target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
              )}
              {link("github") && (
                <a href={link("github")} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
              )}
            </nav>
          </div>
          <div className="footer-legal">
            <span>{s.copyright}</span>
            <span>{s.local}</span>
          </div>
        </div>
      </footer>
      <OutcomePrompt />
      <ExternalGuard />
    </>
  );
}

/** Shows a retry message if a lazy page fails to load (e.g. offline) or crashes. */
export class RouteBoundary extends Component {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  componentDidCatch(err) {
    console.error(err);
  }
  render() {
    if (!this.state.error) return this.props.children;
    const s = common[this.props.lang ?? "ru"];
    return (
      <div role="alert" className="wrap page text-center">
        <h1 className="my-6 font-bold text-xl">{s.loadError}</h1>
        <button type="button" className="btn primary" onClick={() => location.reload()}>
          {s.retry}
        </button>
      </div>
    );
  }
}

export function NotFound() {
  const { lang } = useStore();
  return (
    <div className="wrap page text-center">
      <p className="eyebrow">404</p>
      <h1 className="page-title my-6">{common[lang].error}</h1>
      <Link className="btn primary" to="/">
        {common[lang].back}
      </Link>
    </div>
  );
}
