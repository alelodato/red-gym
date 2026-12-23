"use client";

// Statistiche anonime della landing (montato solo in app/regala-un-abbonamento/page.js).
// Eventi: pageview, scroll (25/50/75/100), engaged (secondi attivi), cta_click.
// Non dipende dal consenso cookie perché non scrive né legge nulla sul dispositivo,
// tranne il flag di esclusione 'rg_notrack'.
//
// Pensato anche per i browser in-app di Facebook e Instagram, dove gli eventi di
// chiusura pagina spesso non partono e document.hasFocus() può restare falso:
// - il tempo attivo si misura solo con document.visibilityState ed è inviato con un
//   heartbeat ogni 5 secondi mentre la pagina è visibile;
// - lo scroll è inviato appena si raggiunge un traguardo (e ricontrollato a ogni
//   heartbeat, nel caso un evento scroll vada perso);
// - all'uscita (pagehide e visibilitychange → hidden) si inviano gli ultimi dati con
//   navigator.sendBeacon, con fetch keepalive come riserva.
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { SCROLL_STEPS, CTA_LABELS, MAX_ENGAGED_SECONDS } from "@/lib/stats";
import { initVisit, setVisitPath, trackingActive, hit } from "@/lib/visit-client";

const HEARTBEAT_MS = 5000;

// Tipo di link: WhatsApp, telefono o Google Maps.
function ctaType(href) {
  const h = (href || "").toLowerCase();
  if (h.startsWith("tel:")) return "tel";
  if (h.includes("wa.me/") || h.includes("api.whatsapp.com") || h.includes("whatsapp.com/send")) return "whatsapp";
  if (h.includes("google.com/maps") || h.includes("maps.google.") || h.includes("maps.app.goo.gl")) return "maps";
  return "";
}

// Posizione del pulsante: data-location di TrackedLink, altrimenti header o footer.
function ctaLocation(link) {
  const tagged = link.closest("[data-location]");
  if (tagged) return tagged.getAttribute("data-location") || "";
  if (link.closest("footer")) return "footer";
  if (link.closest("header")) return "header";
  return "";
}

// Percentuale di pagina vista, robusta alle differenze tra browser e WebView.
function scrollPercent() {
  const doc = document.scrollingElement || document.documentElement;
  const body = document.body;
  const top = Math.max(window.scrollY || 0, window.pageYOffset || 0, doc.scrollTop || 0, body ? body.scrollTop || 0 : 0);
  const view = (window.visualViewport && window.visualViewport.height) || window.innerHeight || doc.clientHeight || 0;
  const total = Math.max(doc.scrollHeight || 0, body ? body.scrollHeight || 0 : 0);
  if (total <= 0) return 0;
  return ((top + view) / total) * 100;
}

const isVisible = () => document.visibilityState === "visible";

export default function VisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    let cleanup = () => {};
    try {
      initVisit();
      setVisitPath(pathname);
      if (!trackingActive()) return undefined;

      hit("pageview");

      // --- scroll: ogni traguardo una sola volta per visita, inviato subito
      const reached = new Set();
      const checkScroll = (exit = false) => {
        try {
          const pct = scrollPercent();
          for (const step of SCROLL_STEPS) {
            const target = step === 100 ? 98 : step;
            if (pct >= target && !reached.has(step)) {
              reached.add(step);
              hit("scroll", "", step, { exit });
            }
          }
        } catch {}
      };
      let ticking = false;
      const onScroll = () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          ticking = false;
          checkScroll();
        });
      };

      // --- tempo attivo: millisecondi con pagina visibile, misurati con l'orologio
      // (non con il numero di tick del timer, che i browser rallentano in background)
      let activeMs = 0;
      let visibleSince = isVisible() ? Date.now() : null;
      let lastSent = 0;
      const activeSeconds = () => {
        const running = visibleSince === null ? 0 : Date.now() - visibleSince;
        return Math.min(Math.floor((activeMs + running) / 1000), MAX_ENGAGED_SECONDS);
      };
      const sendEngaged = (exit = false) => {
        const seconds = activeSeconds();
        if (seconds >= 1 && seconds > lastSent) {
          lastSent = seconds;
          hit("engaged", "", seconds, { exit });
        }
      };

      // heartbeat: ogni 5 secondi, solo se la pagina è visibile
      const heartbeat = window.setInterval(() => {
        if (!isVisible()) return;
        sendEngaged();
        checkScroll();
      }, HEARTBEAT_MS);

      // uscita o pagina nascosta: ultimi dati con sendBeacon (fetch keepalive di riserva).
      // pagehide e visibilitychange possono scattare entrambi: il secondo non invia
      // nulla di nuovo (seconds > lastSent e traguardi già raggiunti).
      const flush = () => {
        try {
          if (visibleSince !== null) {
            activeMs += Date.now() - visibleSince;
            visibleSince = null;
          }
          checkScroll(true);
          sendEngaged(true);
        } catch {}
      };
      const onVisibility = () => {
        if (document.visibilityState === "hidden") {
          flush();
        } else if (visibleSince === null) {
          visibleSince = Date.now();
        }
      };
      const onPageShow = () => {
        // ritorno dalla cache avanti/indietro: riprende il conteggio
        if (isVisible() && visibleSince === null) visibleSince = Date.now();
      };

      // --- click su WhatsApp, telefono e Google Maps
      const onClick = (e) => {
        try {
          const link = e.target && e.target.closest ? e.target.closest("a[href]") : null;
          if (!link) return;
          const type = ctaType(link.getAttribute("href"));
          if (!type) return;
          const label = `${type}_${ctaLocation(link)}`;
          if (CTA_LABELS.includes(label)) hit("cta_click", label);
        } catch {}
      };

      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      window.addEventListener("pagehide", flush);
      window.addEventListener("pageshow", onPageShow);
      document.addEventListener("click", onClick, true);
      checkScroll(); // pagina corta o già scrollata al caricamento

      cleanup = () => {
        flush();
        window.clearInterval(heartbeat);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
        document.removeEventListener("visibilitychange", onVisibility);
        window.removeEventListener("pagehide", flush);
        window.removeEventListener("pageshow", onPageShow);
        document.removeEventListener("click", onClick, true);
      };
    } catch {
      // il tracciamento non deve mai rompere la pagina
    }
    return () => {
      try {
        cleanup();
      } catch {}
    };
  }, [pathname]);

  return null;
}
