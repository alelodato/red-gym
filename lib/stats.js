// Statistiche anonime di utilizzo della landing: funzioni pure condivise da browser,
// API e dashboard. Nessuna dipendenza da Node o dal browser: si testano con `npm test`.
//
// Privacy: queste funzioni lavorano solo su categorie. Il referrer e i parametri
// dell'URL servono a classificare la sorgente nel browser e non vengono mai inviati.

export const EVENTS = ["pageview", "scroll", "engaged", "cta_click"];
export const SOURCES = ["google_ads", "google_organic", "meta", "direct", "social", "other"];
export const DEVICES = ["mobile", "tablet", "desktop"];
export const ENVS = ["prod", "preview", "dev"];
export const SCROLL_STEPS = [25, 50, 75, 100];
export const MAX_ENGAGED_SECONDS = 86400;

// Pagine tracciate: solo la landing della campagna.
export const TRACKED_PATHS = ["/regala-un-abbonamento"];

// Etichette dei clic: "<tipo>_<posizione>". Whitelist: il server rifiuta tutto il resto.
// Le posizioni sono quelle passate a TrackedLink nella landing (prop location),
// più header e footer per i link di Navbar e Footer.
export const CTA_TYPES = ["whatsapp", "tel", "maps"];
export const CTA_LABELS = [
  "whatsapp_hero",
  "whatsapp_durata_1_mese",
  "whatsapp_durata_3_mesi",
  "whatsapp_durata_6_mesi",
  "whatsapp_durata_12_mesi",
  "whatsapp_cta_finale",
  "whatsapp_sticky",
  "whatsapp_barra_mobile", // nome usato fino al 17/12/2026, tenuto per i dati già salvati
  "whatsapp_footer",
  "tel_hero",
  "tel_footer",
  "maps_dove_siamo",
];

// Nomi leggibili per la dashboard.
export const CTA_NAMES = {
  whatsapp_hero: "WhatsApp · hero",
  whatsapp_durata_1_mese: "WhatsApp · card 1 mese",
  whatsapp_durata_3_mesi: "WhatsApp · card 3 mesi",
  whatsapp_durata_6_mesi: "WhatsApp · card 6 mesi",
  whatsapp_durata_12_mesi: "WhatsApp · card 12 mesi",
  whatsapp_cta_finale: "WhatsApp · dove siamo",
  whatsapp_sticky: "WhatsApp · barra mobile",
  whatsapp_barra_mobile: "WhatsApp · barra mobile (prima del 17/12)",
  whatsapp_footer: "WhatsApp · footer",
  tel_hero: "Chiama · hero",
  tel_footer: "Telefono · footer",
  maps_dove_siamo: "Google Maps · dove siamo",
};

export function ctaType(label) {
  return String(label || "").split("_")[0];
}

const VISIT_ID_RE = /^[a-zA-Z0-9-]{8,40}$/;
const PATH_RE = /^\/[A-Za-z0-9\-._~%/]*$/;

// ---------------------------------------------------------------------------
// Bot
// ---------------------------------------------------------------------------

const BOT_RE = new RegExp(
  [
    "\\bbot\\b", "bot[/;]", "crawl", "spider", "slurp", "headless", "lighthouse", "pagespeed", "ptst",
    "facebookexternalhit", "facebookcatalog", "whatsapp", "telegrambot", "skypeuripreview",
    "curl/", "wget", "python", "httpclient", "java/", "go-http", "axios", "node-fetch", "undici",
    "postman", "phantomjs", "selenium", "puppeteer", "playwright", "google-inspectiontool",
    "adsbot", "mediapartners", "googleother", "bingpreview", "ahrefs", "semrush", "mj12",
    "dotbot", "yandex", "baidu", "duckduck", "petalbot", "gptbot", "claudebot", "ccbot",
    "bytespider", "applebot", "amazonbot", "chatgpt", "perplexity", "uptime", "monitor", "scan",
  ].join("|"),
  "i"
);

export function isBot(userAgent) {
  if (typeof userAgent !== "string" || userAgent.trim().length < 10) return true;
  return BOT_RE.test(userAgent);
}

// ---------------------------------------------------------------------------
// Dispositivo
// ---------------------------------------------------------------------------

// width/height: dimensioni dello schermo; coarsePointer: input touch principale.
export function classifyDevice({ width, height, coarsePointer } = {}) {
  const w = Number(width) || 0;
  const h = Number(height) || 0;
  const shortSide = Math.min(w || h, h || w);
  if (coarsePointer) return shortSide > 0 && shortSide < 600 ? "mobile" : "tablet";
  if (w > 0 && w < 768) return "mobile";
  return "desktop";
}

// ---------------------------------------------------------------------------
// Sorgente
// ---------------------------------------------------------------------------

const SOCIAL_DOMAINS = [
  "facebook.com", "fb.com", "fb.me", "instagram.com", "linkedin.com", "lnkd.in", "t.co", "twitter.com",
  "x.com", "tiktok.com", "youtube.com", "youtu.be", "pinterest.com", "pinterest.it", "reddit.com",
  "threads.net", "whatsapp.com", "wa.me", "t.me", "telegram.org", "snapchat.com",
];
const GOOGLE_RE = /(^|\.)google\.[a-z]{2,3}(\.[a-z]{2})?$/;
const GOOGLE_ADS_HOSTS = ["googleadservices.com", "googlesyndication.com", "doubleclick.net"];

function stripWww(host) {
  return String(host || "").toLowerCase().replace(/^www\./, "");
}

function hostMatches(host, domains) {
  return domains.some((d) => host === d || host.endsWith("." + d));
}

// search: window.location.search; referrer: document.referrer; host: window.location.host.
// Il parametro gclid (o gbraid/wbraid, usati da Google Ads su iOS) serve solo a dire
// "arriva da un annuncio": il valore non viene letto né salvato.
export function classifySource({ search = "", referrer = "", host = "" } = {}) {
  let params;
  try {
    params = new URLSearchParams(search);
  } catch {
    params = new URLSearchParams();
  }
  if (["gclid", "gbraid", "wbraid"].some((k) => params.get(k))) return "google_ads";
  // Campagne Meta (Facebook e Instagram) taggate con utm_source=meta: i browser in-app
  // spesso non inviano il referrer, quindi va riconosciuta prima di "direct".
  if ((params.get("utm_source") || "").trim().toLowerCase() === "meta") return "meta";

  let refHost = "";
  try {
    refHost = referrer ? stripWww(new URL(referrer).hostname) : "";
  } catch {
    refHost = "";
  }
  if (!refHost) return "direct";
  // Navigazione interna: non è una nuova sorgente esterna.
  if (host && refHost === stripWww(String(host).split(":")[0])) return "direct";
  if (hostMatches(refHost, GOOGLE_ADS_HOSTS)) return "google_ads";
  if (GOOGLE_RE.test(refHost)) return "google_organic";
  if (hostMatches(refHost, SOCIAL_DOMAINS)) return "social";
  return "other";
}

// ---------------------------------------------------------------------------
// Validazione dell'evento ricevuto dall'API (whitelist)
// ---------------------------------------------------------------------------

export function isTrackedPath(path) {
  return TRACKED_PATHS.includes(path);
}

export function normalizePath(path) {
  if (typeof path !== "string") return null;
  let clean = path.split(/[?#]/)[0];
  if (clean.length > 1) clean = clean.replace(/\/+$/, "");
  if (!clean || clean.length > 200 || !PATH_RE.test(clean)) return null;
  return clean;
}

// Restituisce l'evento normalizzato oppure null se non è valido.
export function validateHit(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;

  const visit_id = typeof raw.visit_id === "string" ? raw.visit_id : "";
  if (!VISIT_ID_RE.test(visit_id)) return null;

  const event = raw.event;
  if (!EVENTS.includes(event)) return null;

  const path = normalizePath(raw.path);
  if (!path || !isTrackedPath(path)) return null;

  const source = raw.source;
  if (!SOURCES.includes(source)) return null;

  const device = raw.device;
  if (!DEVICES.includes(device)) return null;

  const label = typeof raw.label === "string" ? raw.label.trim().toLowerCase() : "";
  const num = Number(raw.value);
  const value = Number.isFinite(num) ? Math.round(num) : NaN;

  const out = { visit_id, event, path, source, device, label: "", value: 0 };

  switch (event) {
    case "pageview":
      return out;
    case "scroll":
      if (!SCROLL_STEPS.includes(value)) return null;
      return { ...out, value };
    case "engaged":
      if (!(value >= 1 && value <= MAX_ENGAGED_SECONDS)) return null;
      return { ...out, value };
    case "cta_click":
      if (!CTA_LABELS.includes(label)) return null;
      return { ...out, label };
    default:
      return null;
  }
}

export function envFromVercel(vercelEnv) {
  if (vercelEnv === "production") return "prod";
  if (vercelEnv === "preview") return "preview";
  return "dev";
}

// ---------------------------------------------------------------------------
// Aggregazioni per la dashboard
// ---------------------------------------------------------------------------

// Raggruppa le righe per visit_id. Una visita = un caricamento di pagina.
export function buildVisits(rows) {
  const byId = new Map();
  const sorted = [...(rows || [])].sort((a, b) => String(a.created_at).localeCompare(String(b.created_at)));

  for (const r of sorted) {
    let v = byId.get(r.visit_id);
    if (!v) {
      v = {
        visit_id: r.visit_id,
        start: r.created_at,
        path: r.path,
        device: r.device,
        source: r.source,
        hasPageview: false,
        scrollMax: 0,
        engagedSec: 0,
        cta: [],
      };
      byId.set(r.visit_id, v);
    }
    switch (r.event) {
      case "pageview":
        if (!v.hasPageview) {
          // la prima pagina vista definisce ingresso, sorgente e dispositivo
          v.hasPageview = true;
          v.path = r.path;
          v.source = r.source;
          v.device = r.device;
        }
        break;
      case "scroll":
        v.scrollMax = Math.max(v.scrollMax, Number(r.value) || 0);
        break;
      case "engaged":
        v.engagedSec = Math.max(v.engagedSec, Number(r.value) || 0);
        break;
      case "cta_click":
        if (!v.cta.includes(r.label)) v.cta.push(r.label);
        break;
      default:
        break;
    }
  }

  return [...byId.values()]
    .map((v) => ({
      ...v,
      contact: v.cta.some((l) => ["whatsapp", "tel"].includes(ctaType(l))),
      whatsapp: v.cta.some((l) => ctaType(l) === "whatsapp"),
      tel: v.cta.some((l) => ctaType(l) === "tel"),
      events: v.cta.map((l) => CTA_NAMES[l] || l),
    }))
    .sort((a, b) => String(b.start).localeCompare(String(a.start)));
}

export function pct(part, total, decimals = 1) {
  if (!total) return 0;
  const f = 10 ** decimals;
  return Math.round((part / total) * 100 * f) / f;
}

// Funnel: arrivi → scroll ≥ 50% → click WhatsApp o telefono → click WhatsApp.
export function buildFunnel(visits) {
  const list = visits || [];
  const total = list.length;
  const steps = [
    { key: "arrivi", label: "Arrivi", count: total },
    { key: "scroll50", label: "Scroll ≥ 50%", count: list.filter((v) => v.scrollMax >= 50).length },
    { key: "contatto", label: "Click WhatsApp o telefono", count: list.filter((v) => v.contact).length },
    { key: "whatsapp", label: "Click WhatsApp", count: list.filter((v) => v.whatsapp).length },
  ];
  return steps.map((s, i) => ({
    ...s,
    pctOfStart: pct(s.count, total),
    pctOfPrev: i === 0 ? (total ? 100 : 0) : pct(s.count, steps[i - 1].count),
  }));
}

function avg(nums) {
  if (!nums.length) return 0;
  return Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);
}

export function summarize(visits) {
  const list = visits || [];
  const total = list.length;
  const count = (fn) => list.filter(fn).length;
  return {
    visits: total,
    googleAds: count((v) => v.source === "google_ads"),
    googleAdsPct: pct(count((v) => v.source === "google_ads"), total),
    devicePct: Object.fromEntries(DEVICES.map((d) => [d, pct(count((v) => v.device === d), total)])),
    avgEngagedSec: avg(list.map((v) => v.engagedSec)),
    avgScroll: avg(list.map((v) => v.scrollMax)),
    contactVisits: count((v) => v.contact),
    contactPct: pct(count((v) => v.contact), total),
    whatsappVisits: count((v) => v.whatsapp),
    telVisits: count((v) => v.tel),
  };
}

// Tabella per dimensione (source, device).
export function groupVisits(visits, key) {
  const list = visits || [];
  const groups = new Map();
  for (const v of list) {
    const k = v[key];
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(v);
  }
  return [...groups.entries()]
    .map(([k, vs]) => ({
      key: k,
      visits: vs.length,
      pct: pct(vs.length, list.length),
      avgEngagedSec: avg(vs.map((v) => v.engagedSec)),
      avgScroll: avg(vs.map((v) => v.scrollMax)),
      contact: vs.filter((v) => v.contact).length,
      contactPct: pct(vs.filter((v) => v.contact).length, vs.length),
    }))
    .sort((a, b) => b.visits - a.visits || String(a.key).localeCompare(String(b.key)));
}

// Click per pulsante: in quante visite è stato cliccato ciascun pulsante.
export function groupClicks(visits) {
  const list = visits || [];
  const counts = new Map();
  for (const v of list) {
    for (const l of v.cta) counts.set(l, (counts.get(l) || 0) + 1);
  }
  return [...counts.entries()]
    .map(([key, n]) => ({ key, visits: n, pct: pct(n, list.length) }))
    .sort((a, b) => b.visits - a.visits || CTA_LABELS.indexOf(a.key) - CTA_LABELS.indexOf(b.key));
}

// ---------------------------------------------------------------------------
// Periodi (fuso orario di Roma)
// ---------------------------------------------------------------------------

// Giorno da cui parte il tracciamento della campagna di Natale.
export const CAMPAIGN_START_DAY = "2026-12-16";
export const PERIODS = [
  { key: "oggi", label: "Oggi" },
  { key: "7g", label: "7 giorni" },
  { key: "30g", label: "30 giorni" },
  { key: "campagna", label: "Dal 16 dic" },
];
export const DEFAULT_PERIOD = "7g";

function tzOffsetMinutes(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);
  const get = (t) => Number(parts.find((p) => p.type === t).value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.round((asUtc - date.getTime()) / 60000);
}

// Mezzanotte (ora di Roma) del giorno "YYYY-MM-DD", come Date UTC.
export function romeMidnight(day) {
  const [y, m, d] = day.split("-").map(Number);
  const guess = new Date(Date.UTC(y, m - 1, d, 0, 0, 0));
  const offset = tzOffsetMinutes(guess, "Europe/Rome");
  return new Date(guess.getTime() - offset * 60000);
}

export function romeDay(date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome" }).format(date);
}

export function periodStart(period, now = new Date()) {
  switch (period) {
    case "oggi":
      return romeMidnight(romeDay(now));
    case "30g":
      return new Date(now.getTime() - 30 * 86400000);
    case "campagna":
      return romeMidnight(CAMPAIGN_START_DAY);
    case "7g":
    default:
      return new Date(now.getTime() - 7 * 86400000);
  }
}

export function normalizePeriod(p) {
  return PERIODS.some((x) => x.key === p) ? p : DEFAULT_PERIOD;
}

export function normalizeEnv(e, fallback) {
  return ENVS.includes(e) ? e : fallback;
}

// ---------------------------------------------------------------------------
// Riepilogo testuale da copiare
// ---------------------------------------------------------------------------

export function buildSummaryText({ periodLabel, env, from, to, summary, funnel, funnelAds, bySource, byClick }) {
  const fmt = (d) => new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", day: "2-digit", month: "2-digit" }).format(d);
  const funnelLine = (f) => f.map((s, i) => (i === 0 ? `${s.count}` : `${s.count} (${s.pctOfStart}%)`)).join(" → ");
  return [
    `Red Gym – landing Natale, statistiche anonime (${env})`,
    `Periodo: ${periodLabel}, dal ${fmt(from)} al ${fmt(to)}`,
    `Visite: ${summary.visits} · da Google Ads: ${summary.googleAds} (${summary.googleAdsPct}%)`,
    `Dispositivi: mobile ${summary.devicePct.mobile}% · desktop ${summary.devicePct.desktop}% · tablet ${summary.devicePct.tablet}%`,
    `Tempo attivo medio: ${summary.avgEngagedSec}s · scroll medio: ${summary.avgScroll}%`,
    `Visite con click WhatsApp o telefono: ${summary.contactVisits} (${summary.contactPct}%) · WhatsApp ${summary.whatsappVisits} · telefono ${summary.telVisits}`,
    `Funnel (arrivi → scroll ≥50% → click WhatsApp o telefono → click WhatsApp): ${funnelLine(funnel)}`,
    `Funnel Google Ads: ${funnelLine(funnelAds)}`,
    `Sorgenti: ${bySource.map((r) => `${r.key} ${r.visits}`).join(" · ") || "-"}`,
    `Pulsanti: ${byClick.map((r) => `${CTA_NAMES[r.key] || r.key} ${r.visits}`).join(" · ") || "-"}`,
  ].join("\n");
}
