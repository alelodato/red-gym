// Dashboard privata delle statistiche anonime della landing /regala-un-abbonamento.
// Protetta da password (STATS_PASSWORD) e cookie di amministrazione firmato (STATS_SECRET).
// noindex/nofollow, non collegata dal sito ed esclusa dalla sitemap.
import { isAuthenticated, authConfigProblem } from "@/lib/stats-auth";
import { resolveFilters, fetchEvents, buildDashboard } from "@/lib/stats-data";
import { PERIODS, ENVS, CTA_NAMES } from "@/lib/stats";
import LoginForm from "./LoginForm";
import CopySummary from "./CopySummary";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata = {
  title: { absolute: "Statistiche | Red Gym" },
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

const SOURCE_NAMES = {
  google_ads: "Google Ads",
  google_organic: "Google organico",
  meta: "Meta",
  direct: "Diretto / interno",
  social: "Social",
  other: "Altri siti",
};
const DEVICE_NAMES = { mobile: "Mobile", tablet: "Tablet", desktop: "Desktop" };
const ENV_NAMES = { prod: "Produzione", preview: "Preview", dev: "Sviluppo" };

const CARD = "rounded-xl border border-brand-gray200 bg-white shadow-soft";
const H2 = "font-heading uppercase tracking-wide text-lg mb-3";
const TH = "px-1 py-2 text-xs font-semibold uppercase tracking-wide text-brand-red";

function fmtTime(iso) {
  return new Intl.DateTimeFormat("it-IT", {
    timeZone: "Europe/Rome",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

function fmtDay(date) {
  return new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", day: "2-digit", month: "short" }).format(date);
}

function filterHref(filters, change) {
  const p = new URLSearchParams({ periodo: filters.period, env: filters.env, ...change });
  return `/statistiche?${p.toString()}`;
}

function Shell({ children }) {
  return (
    <div className="bg-brand-offwhite px-4 py-8 sm:px-6 lg:py-12">
      <div className="mx-auto flex max-w-5xl flex-col gap-5">{children}</div>
    </div>
  );
}

const LOGIN_ERRORS = {
  password: "Password non corretta.",
  origine: "Richiesta non valida: ricarica la pagina e riprova.",
  config: "Accesso non configurato: imposta STATS_PASSWORD e STATS_SECRET su Vercel.",
};

function Login({ message }) {
  return (
    <Shell>
      <div className={`${CARD} mx-auto mt-6 w-full max-w-sm p-6`}>
        <p className="section-title text-sm text-brand-red">Area riservata</p>
        <h1 className="font-heading uppercase tracking-wide mt-1 mb-5 text-3xl">Statistiche</h1>
        <LoginForm message={message} />
      </div>
    </Shell>
  );
}

function Kpi({ label, value, sub }) {
  return (
    <div className={`${CARD} p-4`}>
      <p className="section-title mb-1 text-xs text-brand-red">{label}</p>
      <p className="font-heading text-2xl leading-tight">{value}</p>
      {sub && <p className="mt-1 text-xs text-black/60">{sub}</p>}
    </div>
  );
}

function Funnel({ title, steps }) {
  return (
    <section className={`${CARD} p-4 sm:p-5`}>
      <h2 className={H2}>{title}</h2>
      <ol className="flex flex-col gap-3">
        {steps.map((s, i) => (
          <li key={s.key}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-semibold">{s.label}</span>
              <span className="whitespace-nowrap text-black/70">
                <strong className="text-brand-black">{s.count}</strong>
                {i > 0 && <> · {s.pctOfStart}%</>}
              </span>
            </div>
            <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-brand-gray200">
              <div
                className="h-full rounded-full bg-brand-red"
                style={{ width: `${Math.max(s.pctOfStart, s.count > 0 ? 2 : 0)}%` }}
              />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function GroupTable({ title, rows, names, keyLabel }) {
  return (
    <section className={`${CARD} p-4 sm:p-5`}>
      <h2 className={H2}>{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-black/60">Nessun dato nel periodo.</p>
      ) : (
        <div className="-mx-1 overflow-x-auto">
          <table className="w-full min-w-[460px] text-sm">
            <thead>
              <tr className="text-left">
                <th className={TH}>{keyLabel}</th>
                <th className={`${TH} text-right`}>Visite</th>
                <th className={`${TH} text-right`}>%</th>
                <th className={`${TH} text-right`}>Sec.</th>
                <th className={`${TH} text-right`}>Scroll</th>
                <th className={`${TH} text-right`}>Contatti</th>
                <th className={`${TH} text-right`}>% contatti</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key} className="border-t border-brand-gray200 text-black/70">
                  <td className="px-1 py-2 font-semibold text-brand-black">{names ? names[r.key] || r.key : r.key}</td>
                  <td className="px-1 py-2 text-right">{r.visits}</td>
                  <td className="px-1 py-2 text-right">{r.pct}%</td>
                  <td className="px-1 py-2 text-right">{r.avgEngagedSec}</td>
                  <td className="px-1 py-2 text-right">{r.avgScroll}%</td>
                  <td className="px-1 py-2 text-right">{r.contact}</td>
                  <td className="px-1 py-2 text-right">{r.contactPct}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function ClickTable({ rows }) {
  return (
    <section className={`${CARD} p-4 sm:p-5`}>
      <h2 className={H2}>Click per pulsante</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-black/60">Nessun click nel periodo.</p>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left">
              <th className={TH}>Pulsante</th>
              <th className={`${TH} text-right`}>Visite con click</th>
              <th className={`${TH} text-right`}>% visite</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-t border-brand-gray200 text-black/70">
                <td className="px-1 py-2 font-semibold text-brand-black">{CTA_NAMES[r.key] || r.key}</td>
                <td className="px-1 py-2 text-right">{r.visits}</td>
                <td className="px-1 py-2 text-right">{r.pct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

function pillClass(active, small) {
  if (small) {
    return active
      ? "whitespace-nowrap rounded-full bg-brand-black px-3 py-1.5 text-xs font-semibold text-white"
      : "whitespace-nowrap rounded-full border border-brand-gray200 bg-white px-3 py-1.5 text-xs text-brand-black";
  }
  return active
    ? "whitespace-nowrap rounded-full bg-brand-red px-4 py-2 text-sm font-semibold text-white"
    : "whitespace-nowrap rounded-full border border-brand-gray200 bg-white px-4 py-2 text-sm text-brand-black";
}

export default async function StatistichePage({ searchParams }) {
  const params = await searchParams;
  const configProblem = authConfigProblem();
  if (configProblem || !(await isAuthenticated())) {
    const code = typeof params?.errore === "string" ? params.errore : "";
    return <Login message={configProblem || LOGIN_ERRORS[code] || ""} />;
  }

  const filters = resolveFilters(params);
  const { rows, error, truncated } = await fetchEvents(filters);
  const d = error ? null : buildDashboard(rows, filters);
  const exportHref = `/statistiche/export?${new URLSearchParams({ periodo: filters.period, env: filters.env }).toString()}`;

  return (
    <Shell>
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="section-title text-sm text-brand-red">Statistiche anonime</p>
          <h1 className="font-heading uppercase tracking-wide mt-1 text-3xl leading-tight">Landing Natale</h1>
          <p className="mt-1 text-sm text-black/60">
            /regala-un-abbonamento · {ENV_NAMES[filters.env]} · dal {fmtDay(filters.from)} a oggi
          </p>
        </div>
        <form method="post" action="/statistiche/esci">
          <button type="submit" className="px-2 py-2 text-sm text-brand-red underline underline-offset-2">
            Esci
          </button>
        </form>
      </header>

      <nav aria-label="Filtri" className="flex flex-col gap-2">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {PERIODS.map((p) => (
            <a
              key={p.key}
              href={filterHref(filters, { periodo: p.key })}
              aria-current={p.key === filters.period ? "true" : undefined}
              className={pillClass(p.key === filters.period, false)}
            >
              {p.label}
            </a>
          ))}
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {ENVS.map((e) => (
            <a
              key={e}
              href={filterHref(filters, { env: e })}
              aria-current={e === filters.env ? "true" : undefined}
              className={pillClass(e === filters.env, true)}
            >
              {ENV_NAMES[e]}
            </a>
          ))}
        </div>
      </nav>

      {error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <p className="mb-1 font-semibold">Impossibile leggere le statistiche da Supabase.</p>
          <p className="break-words">
            Errore: <code className="rounded bg-white/70 px-1">{error.message}</code>
          </p>
          {error.hint && <p className="mt-2">{error.hint}</p>}
        </div>
      )}

      {d && (
        <>
          {truncated && (
            <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              Il periodo contiene troppi eventi: sono mostrati solo i primi 200.000. Scegli un periodo più breve.
            </p>
          )}

          <section className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            <Kpi label="Visite" value={d.summary.visits} />
            <Kpi label="Da Google Ads" value={d.summary.googleAds} sub={`${d.summary.googleAdsPct}% delle visite`} />
            <Kpi
              label="Contatti"
              value={d.summary.contactVisits}
              sub={`${d.summary.contactPct}% · WhatsApp ${d.summary.whatsappVisits} · tel. ${d.summary.telVisits}`}
            />
            <Kpi label="Tempo attivo medio" value={`${d.summary.avgEngagedSec} s`} />
            <Kpi
              label="Scroll medio"
              value={`${d.summary.avgScroll}%`}
              sub={`mobile ${d.summary.devicePct.mobile}% · desktop ${d.summary.devicePct.desktop}%`}
            />
          </section>

          <div className="flex gap-3">
            <CopySummary text={d.summaryText} />
            <a
              href={exportHref}
              className="flex-1 rounded-md border border-brand-red px-5 py-3 text-center text-sm font-semibold tracking-wide text-brand-red transition-colors hover:bg-brand-red hover:text-white"
            >
              Scarica CSV
            </a>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Funnel title="Funnel – tutte le visite" steps={d.funnel} />
            <Funnel title="Funnel – Google Ads" steps={d.funnelAds} />
          </div>

          <ClickTable rows={d.byClick} />
          <GroupTable title="Per sorgente" rows={d.bySource} names={SOURCE_NAMES} keyLabel="Sorgente" />
          <GroupTable title="Per dispositivo" rows={d.byDevice} names={DEVICE_NAMES} keyLabel="Dispositivo" />

          <section className={`${CARD} p-4 sm:p-5`}>
            <h2 className={H2}>Ultime 50 visite</h2>
            {d.latest.length === 0 ? (
              <p className="text-sm text-black/60">Nessuna visita nel periodo.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-brand-gray200">
                {d.latest.map((v) => (
                  <li key={v.visit_id} className="py-2.5 text-sm">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold">
                        {SOURCE_NAMES[v.source] || v.source} · {DEVICE_NAMES[v.device] || v.device}
                      </span>
                      <span className="whitespace-nowrap text-xs text-black/60">{fmtTime(v.start)}</span>
                    </div>
                    <p className="mt-0.5 text-xs text-black/70">
                      scroll {v.scrollMax}% · {v.engagedSec} s
                    </p>
                    {v.events.length > 0 && <p className="mt-0.5 text-xs text-brand-red">{v.events.join(" · ")}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <p className="text-xs text-black/60">
            Una visita = un caricamento della landing. Dati anonimi: nessun cookie, IP o identificativo persistente.
            &quot;Contatti&quot; = visite con almeno un click su WhatsApp o telefono.
          </p>
        </>
      )}
    </Shell>
  );
}
