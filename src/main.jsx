import { StrictMode, lazy } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Route, Routes } from "react-router-dom";
import "./styles/base.css";
import "./styles/v2.css";
import { StoreProvider } from "./state/store.jsx";
import Layout, { NotFound, RouteBoundary } from "./components/Layout.jsx";
import Home from "./pages/Home.jsx";

const Assessment = lazy(() => import("./pages/Assessment.jsx"));
const Opportunities = lazy(() => import("./pages/Opportunities.jsx"));
const Professions = lazy(() => import("./pages/Professions.jsx"));
const Roadmap = lazy(() => import("./pages/Roadmap.jsx"));
const Progress = lazy(() => import("./pages/Progress.jsx"));
const Future = lazy(() => import("./pages/Future.jsx"));
const Compare = lazy(() => import("./pages/Compare.jsx"));
const About = lazy(() => import("./pages/About.jsx"));
const Privacy = lazy(() => import("./pages/Privacy.jsx"));

function App() {
  return (
    <StoreProvider>
      <RouteBoundary>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="assessment" element={<Assessment />} />
            <Route path="opportunities/:id?" element={<Opportunities />} />
            <Route path="professions/:id?" element={<Professions />} />
            <Route path="roadmap" element={<Roadmap />} />
            <Route path="progress" element={<Progress />} />
            <Route path="saved" element={<Opportunities savedOnly />} />
            <Route path="future/:career?" element={<Future />} />
            <Route path="compare" element={<Compare />} />
            <Route path="about" element={<About />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </RouteBoundary>
    </StoreProvider>
  );
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
);

// Offline access after the first visit (production build only, https or localhost).
// Sandboxed viewers that forbid service workers simply keep working online.
if (import.meta.env.PROD && "serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      /* not allowed here: the app still works online */
    });
  });
}
