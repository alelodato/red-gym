// Landing per la campagna Google Ads di Natale 2026.
// Pagina volutamente non collegata dal sito (Navbar, Footer, sitemap) e con noindex.
// Contiene solo informazioni già presenti in altre pagine del sito (prezzi, omaggi e
// condizioni come in app/pricing/page.js): niente offerte o scadenze inventate.

import Image from "next/image";
import TrackedLink from "@/components/TrackedLink";
import MobileStickyBar from "@/components/MobileStickyBar";
import VisitTracker from "@/components/VisitTracker";
import { SITE } from "@/lib/site";

const PAGE_DESCRIPTION =
  "Regala un abbonamento Red Gym da 1, 3, 6 o 12 mesi: il regalo perfetto per chi ama allenarsi. Sala pesi, boxe, kickboxing e arti marziali a Fonte Nuova (RM). Scrivici su WhatsApp.";

export const metadata = {
  title: { absolute: "Regala un abbonamento Red Gym | Natale 2026" },
  description: PAGE_DESCRIPTION,
  alternates: { canonical: "/regala-un-abbonamento" },
  robots: { index: false, follow: false },
  openGraph: {
    title: "Regala un abbonamento Red Gym",
    description: PAGE_DESCRIPTION,
    url: "https://www.redgym.it/regala-un-abbonamento",
    siteName: "Red Gym",
    // Stessa og:image del layout del sito
    images: [{ url: "/og-image2.jpg", width: 1200, height: 630, alt: "Red Gym" }],
    locale: "it_IT",
    type: "website",
  },
};

const WHATSAPP_URL =
  "https://wa.me/393496504500?text=Ciao!%20Vorrei%20informazioni%20sull'abbonamento%20regalo%20Red%20Gym";
const PHONE_URL = "tel:+393496504500";
const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=Via+delle+Molette+245+00013+Fonte+Nuova+RM";

const SECTION = "py-16 sm:py-20 lg:py-24";
const CONTAINER = "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8";

// Tipografia dei titoli di sezione, come SectionHead in app/page.js
const KICKER = "section-title text-brand-red text-sm";
const SECTION_TITLE = "font-heading uppercase tracking-wide mt-2 text-3xl sm:text-4xl lg:text-5xl";

/* ---------- Icone (solo WhatsApp, telefono, posizione) ---------- */

function WhatsAppIcon({ className = "h-5 w-5" }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function PhoneIcon({ className = "h-5 w-5" }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
  );
}

function PinIcon({ className = "h-5 w-5" }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function CheckIcon({ className = "h-4 w-4" }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

/* ---------- Dati ---------- */

const STEPS = [
  { n: "1", title: "Scrivici su WhatsApp", text: "Mandaci un messaggio: ti aiutiamo a scegliere." },
  { n: "2", title: "Scegli la durata dell'abbonamento", text: "1, 3, 6 o 12 mesi: decidi tu quale abbonamento regalare." },
  { n: "3", title: "Ritira il tuo buono regalo", text: "Passa in palestra e ritira il buono, pronto da regalare." },
];

// Iscrizione annuale: app/pricing/page.js ("+ iscr. annuale 20€", "+ iscr. inclusa" nei 12 mesi)
const ENROLLMENT_FEE = "20 €";

// Vantaggi concreti già presenti nel sito. I corsi extra (Judo, Grappling, Karate,
// Boxe) su /pricing sono a pagamento a parte: non vanno presentati come inclusi.
const WEEKDAY_HOURS = SITE.hours[0]; // Lun – Ven, lib/site.js
const PERKS = [
  "Sala pesi con macchine Panatta", // app/about/page.js, sezione Sala pesi
  "Istruttori qualificati", // app/page.js, "Istruttori Qualificati e Appassionati"
  `Aperti ${WEEKDAY_HOURS.label.toLowerCase()} ${WEEKDAY_HOURS.value}`, // lib/site.js
  "6 e 12 mesi: pagamento anche in 2 rate", // app/pricing/page.js, paymentNote
];

// Vantaggi del 12 mesi: app/pricing/page.js ("+ iscr. inclusa" e paymentNote del 12 mesi)
const TWELVE_MONTHS_PERKS = {
  title: "Iscrizione inclusa + borsone in omaggio",
  condition: "Borsone in omaggio pagando in unica soluzione oppure in 2 rate (1ª all'acquisto, 2ª entro 30 gg).",
};

// Durate e prezzo di partenza: app/pricing/page.js (GYM_PLANS), il prezzo più basso
// di ogni durata, cioè "1 fascia oraria (20/23)".
const DURATIONS = [
  { label: "1 mese", priceFrom: "55 €", location: "durata_1_mese" },
  { label: "3 mesi", priceFrom: "155 €", location: "durata_3_mesi" },
  { label: "6 mesi", priceFrom: "280 €", location: "durata_6_mesi" },
  { label: "12 mesi", priceFrom: "470 €", location: "durata_12_mesi", perks: TWELVE_MONTHS_PERKS },
];

// Testi ricavati dai contenuti già presenti nel sito (app/page.js e app/about/page.js)
const REASONS = [
  {
    kicker: "La palestra",
    title: "Sale fitness moderne",
    image: "/palestra2.webp", // foto della sezione "Sala pesi" in app/about/page.js
    alt: "Sala pesi Red Gym a Fonte Nuova",
    text: "Spazi ampi attrezzati con macchinari professionali: in sala pesi un'ampia gamma di macchine Panatta, più sala Olicrom e sala funzionale.",
  },
  {
    kicker: "I corsi",
    title: "Boxe, kickboxing e arti marziali",
    image: "/boxe.png", // foto della sezione Boxe in app/courses/page.js
    alt: "Corso di boxe Red Gym",
    text: "Per gli appassionati degli sport da combattimento: boxe, kickboxing, MMA e arti marziali. E poi yoga, ginnastica posturale e allenamento funzionale.",
  },
  {
    kicker: "Il team",
    title: "Istruttori qualificati",
    image: "/community.jpeg", // foto della sezione Community in app/page.js
    alt: "Istruttori e allievi della community Red Gym",
    text: "Ogni corso è seguito da istruttori certificati, con anni di esperienza e la passione per quello che fanno.",
  },
];

/* ---------- Pagina ---------- */

export default function RegalaUnAbbonamentoPage() {
  return (
    <>
      {/* 1. HERO — tipografia della hero in app/page.js, testo centrato come una locandina.
          Mobile: testo e pulsanti nella prima schermata, buono regalo sotto i pulsanti.
          Da lg: buono regalo a destra del testo. */}
      <section className="relative overflow-hidden bg-brand-black">
        <Image
          src="/palestra7.webp"
          alt="Sala attrezzi Red Gym a Fonte Nuova"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/70" />

        <div className="relative mx-auto flex w-full max-w-7xl 2xl:max-w-[1440px] items-center px-4 py-8 sm:px-6 sm:py-16 lg:min-h-[800px] lg:px-8 lg:py-16">
          <div className="grid w-full items-center gap-8 lg:grid-cols-[3fr_2fr] lg:gap-12">
            <div className="text-center">
              <h1 className="font-heading uppercase tracking-wide text-white mt-2 leading-tight text-4xl sm:text-6xl lg:text-7xl 2xl:text-8xl">
                <span className="text-brand-red text-5xl sm:text-7xl lg:text-8xl">NON SAI COSA</span>{" "}
                <br />
                REGALARE A NATALE?
              </h1>

              <p className="mt-3 mx-auto text-white/85 max-w-2xl leading-relaxed text-sm sm:mt-4 sm:text-lg lg:text-xl">
                Regala un abbonamento Red Gym da 1, 3, 6 o 12 mesi: il regalo perfetto per chi ama allenarsi.
              </p>

              <div className="mt-5 flex flex-col sm:mt-6 sm:flex-row sm:justify-center gap-3">
                <TrackedLink href={WHATSAPP_URL} external event="whatsapp_click" location="hero" className="text-base">
                  <WhatsAppIcon />
                  Scrivici su WhatsApp
                </TrackedLink>
                <TrackedLink href={PHONE_URL} event="phone_click" location="hero" variant="white" className="text-base">
                  <PhoneIcon />
                  Chiama
                </TrackedLink>
              </div>
            </div>

            <div className="mx-auto w-full max-w-sm sm:max-w-md lg:max-w-none">
              <Image
                src="/buono-regalo.png"
                alt="Buono regalo Red Gym"
                width={1200}
                height={600}
                sizes="(min-width: 1024px) 40vw, (min-width: 640px) 448px, 384px"
                className="h-auto w-full drop-shadow-2xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. COME FUNZIONA */}
      <section className={`bg-white ${SECTION}`}>
        <div className={CONTAINER}>
          <p className={KICKER}>Come funziona</p>
          <h2 className={SECTION_TITLE}>Tre passi e il regalo è fatto</h2>

          {/* La numerazione la dà già <ol>: il numero grande è solo decorativo */}
          <ol className="mt-10 grid gap-10 sm:grid-cols-3 sm:gap-8">
            {STEPS.map((s) => (
              <li key={s.n}>
                <span aria-hidden="true" className="font-heading text-brand-red leading-none text-6xl sm:text-7xl">
                  {s.n}
                </span>
                <h3 className="font-heading uppercase tracking-wide text-xl sm:text-2xl mt-3">{s.title}</h3>
                <p className="mt-2 text-black/70 leading-relaxed">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. LE DURATE — sfondo: foto della sezione "Perchè scegliere Red Gym" della home */}
      <section className={`relative overflow-hidden bg-brand-black text-white ${SECTION}`}>
        <Image
          src="/palestra4.webp"
          alt="Sala pesi Red Gym a Fonte Nuova"
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/75" />

        <div className={`relative ${CONTAINER}`}>
          <p className={KICKER}>Le durate</p>
          <h2 className={SECTION_TITLE}>Scegli quanto regalare</h2>

          {/* Prezzo e cosa è incluso: dati da app/pricing/page.js, app/about/page.js, app/page.js, lib/site.js */}
          <div className="mt-5 max-w-3xl font-body">
            <p className="text-base sm:text-lg leading-relaxed text-white">
              Prezzi in base alla fascia oraria scelta. Iscrizione annuale {ENROLLMENT_FEE} (inclusa nei 12 mesi).
            </p>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/85">
              {PERKS.map((perk) => (
                <li key={perk} className="flex items-center gap-1.5">
                  <CheckIcon className="h-4 w-4 shrink-0 text-brand-red" />
                  {perk}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {DURATIONS.map((d) => (
              <div
                key={d.label}
                className="flex flex-col rounded-xl border border-brand-gray200 bg-white text-brand-black p-6 xl:p-5 shadow-soft"
              >
                <h3 className="font-heading uppercase tracking-wide text-3xl sm:text-4xl">{d.label}</h3>
                <div className="mt-3 flex-grow">
                  <p className="font-body text-sm text-black/60">a partire da</p>
                  <p className="font-heading tracking-wide text-brand-red leading-none text-5xl">{d.priceFrom}</p>
                  {/* Solo la card 12 mesi ha d.perks: l'etichetta sta dentro la card */}
                  {d.perks && (
                    <div className="mt-4 rounded-md border border-brand-red/30 bg-brand-red/10 px-3 py-2 font-body">
                      <p className="text-sm font-semibold text-brand-red">{d.perks.title}</p>
                      <p className="mt-0.5 text-xs leading-snug text-black/70">{d.perks.condition}</p>
                    </div>
                  )}
                </div>
                <TrackedLink
                  href={WHATSAPP_URL}
                  external
                  event="whatsapp_click"
                  location={d.location}
                  className="mt-6 w-full px-3 xl:px-2 whitespace-nowrap"
                >
                  <WhatsAppIcon className="h-5 w-5 shrink-0" />
                  Scrivici su WhatsApp
                </TrackedLink>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. PERCHÉ RED GYM */}
      <section className={`bg-white ${SECTION}`}>
        <div className={CONTAINER}>
          <p className={KICKER}>Perché Red Gym</p>
          <h2 className={SECTION_TITLE}>Un regalo che fa bene</h2>

          <div className="mt-10 grid gap-10 sm:grid-cols-3 sm:gap-8">
            {REASONS.map((r) => (
              <div key={r.title} className="border-t-4 border-brand-red pt-5">
                <p className="section-title text-sm text-brand-red">{r.kicker}</p>
                <h3 className="font-heading uppercase tracking-wide text-xl sm:text-2xl mt-1">{r.title}</h3>
                {/* Riquadro foto con lo stesso stile delle card della home */}
                <div className="mt-4 relative overflow-hidden rounded-xl shadow-soft h-[250px] md:h-[220px]">
                  <Image
                    src={r.image}
                    alt={r.alt}
                    fill
                    sizes="(min-width: 640px) 33vw, 100vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-black/10" />
                </div>
                <p className="mt-4 text-black/70 leading-relaxed">{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. DOVE SIAMO + CTA FINALE — sfondo: foto della hero della home */}
      <section className={`relative overflow-hidden bg-brand-black text-white ${SECTION}`}>
        <Image
          src="/hero1.webp"
          alt="Reception Red Gym a Fonte Nuova"
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-black/75" />

        <div className={`relative ${CONTAINER}`}>
          <p className={KICKER}>Dove siamo</p>
          <h2 className={SECTION_TITLE}>Il regalo perfetto per chi ami è a Fonte Nuova</h2>

          <div className="mt-10 grid gap-10 lg:grid-cols-2">
            <div>
              <p className="flex items-start gap-3 text-lg">
                <PinIcon className="mt-1 h-5 w-5 shrink-0 text-brand-red" />
                <span>Via delle Molette 245/247, 00013 Fonte Nuova (RM)</span>
              </p>
              <p className="mt-3 text-white/70 leading-relaxed">
                All&apos;interno del complesso del Centro Commerciale La Fonte, con ampio parcheggio.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <TrackedLink
                  href={WHATSAPP_URL}
                  external
                  event="whatsapp_click"
                  location="cta_finale"
                  className="text-base"
                >
                  <WhatsAppIcon />
                  Scrivici su WhatsApp
                </TrackedLink>
                <TrackedLink href={MAPS_URL} external location="dove_siamo" variant="white" className="text-base">
                  <PinIcon />
                  Apri in Google Maps
                </TrackedLink>
              </div>
            </div>

            <div>
              <p className="font-heading uppercase tracking-wide text-xl">Orari</p>
              <ul className="mt-4 space-y-3 max-w-sm">
                {SITE.hours.map((h) => (
                  <li key={h.label} className="flex justify-between gap-6 border-b border-white/15 pb-3">
                    <span className="text-white/70">{h.label}</span>{" "}
                    <span className="font-semibold">{h.value}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Statistiche anonime senza cookie (vedi lib/stats.js) */}
      <VisitTracker />

      {/* 6. BARRA FISSA MOBILE (lg:hidden, z-50, safe area iOS e spazio in fondo
          al body gestiti da components/MobileStickyBar.js) */}
      <MobileStickyBar>
        <TrackedLink
          href={WHATSAPP_URL}
          external
          event="whatsapp_click"
          location="sticky"
          className="w-full py-4 text-base"
        >
          <WhatsAppIcon />
          Scrivici su WhatsApp
        </TrackedLink>
      </MobileStickyBar>
    </>
  );
}
