// Interactive map of the catalog (Leaflet + OpenStreetMap tiles + clustering).
// Loaded lazily, only when the user switches to the map view.
// Geolocation is never requested. Coordinates are only those of verified addresses.
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import L from "./leafletGlobal.js";
import "leaflet.markercluster";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import { careerById } from "../data/careers.js";
import { ot } from "../i18n/opps.js";
import { orgOf, coordsOf } from "../lib/catalog.js";
import { routeLinks } from "../lib/contact.js";
import { priceLabel, audienceLabel } from "./OpportunityCard.jsx";

const KARAGANDA = [49.8047, 73.1094];

const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function icon(color) {
  return L.divIcon({
    className: "v2-marker",
    html: `<span style="--c:${color}"></span>`,
    iconSize: [30, 30],
    iconAnchor: [15, 28],
    popupAnchor: [0, -26],
  });
}

function popupHtml(o, lang) {
  const d = ot[lang];
  const org = orgOf(o);
  const [lat, lon] = coordsOf(o);
  const r = routeLinks([lat, lon]);
  const audience = audienceLabel(o, lang) || d.unknown;
  return `<div class="v2-popup">
    <small>${escapeHtml(org.short[lang])}</small>
    <b>${escapeHtml(o.title[lang])}</b>
    <span>${escapeHtml(d.price)}: ${escapeHtml(priceLabel(o.price, lang))} · ${escapeHtml(d.admission)}: ${escapeHtml(audience)}</span>
    <p>${escapeHtml(o.summary[lang])}</p>
    <div>
      <a href="#/opportunities/${encodeURIComponent(o.id)}" data-id="${escapeHtml(o.id)}" class="v2-popup-more">${escapeHtml(d.details)}</a>
      <a href="${r.dgis}" target="_blank" rel="noopener noreferrer">${escapeHtml(lang === "kz" ? "2GIS-те бағыт құру" : "Построить маршрут в 2GIS")}</a>
    </div>
  </div>`;
}

export default function MapView({ items, lang }) {
  const el = useRef(null);
  const map = useRef(null);
  const layer = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const m = L.map(el.current, { center: KARAGANDA, zoom: 12, scrollWheelZoom: false, zoomAnimation: !reduce, markerZoomAnimation: !reduce });
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
    }).addTo(m);
    map.current = m;
    // Internal links inside popups use the SPA router.
    const onClick = (e) => {
      const a = e.target.closest?.("a.v2-popup-more");
      if (a) {
        e.preventDefault();
        navigate("/opportunities/" + a.dataset.id, { state: { from: "/opportunities?view=map" } });
      }
    };
    el.current.addEventListener("click", onClick);
    const node = el.current;
    return () => {
      node.removeEventListener("click", onClick);
      m.stop();
      m.off();
      m.remove();
      map.current = null;
    };
  }, [navigate]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    layer.current?.remove();
    const group = L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 40, spiderfyOnMaxZoom: true });
    const bounds = [];
    for (const o of items) {
      const c = coordsOf(o);
      if (!c) continue;
      const color = careerById[o.careers[0]].color;
      L.marker(c, { icon: icon(color), title: o.title[lang], keyboard: true, alt: o.title[lang] })
        .bindPopup(popupHtml(o, lang), { maxWidth: 280 })
        .addTo(group);
      bounds.push(c);
    }
    group.addTo(m);
    layer.current = group;
    if (bounds.length > 1) m.fitBounds(bounds, { padding: [40, 40], maxZoom: 14, animate: false });
    else if (bounds.length === 1) m.setView(bounds[0], 15, { animate: false });
    else m.setView(KARAGANDA, 12, { animate: false });
  }, [items, lang]);

  return (
    <div className="v2-map-shell">
      <div ref={el} className="v2-map" role="region" aria-label={lang === "kz" ? "Мүмкіндіктер картасы" : "Карта возможностей"} />
      <ul className="v2-legend" aria-label={lang === "kz" ? "Түстер" : "Цвета"}>
        {Object.values(careerById).map((c) => (
          <li key={c.id}>
            <span style={{ background: c.color }} aria-hidden="true" />
            {c.name[lang]}
          </li>
        ))}
      </ul>
    </div>
  );
}
