// Pagina per escludere le proprie visite dalle statistiche anonime della landing
// (flag 'rg_notrack' in localStorage, valido solo per questo browser). Non indicizzata,
// non collegata dal sito ed esclusa dalla sitemap.
import ExcludeToggle from "@/components/ExcludeToggle";

export const metadata = {
  title: { absolute: "Escludi le mie visite | Red Gym" },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function EscludiVisitePage() {
  return (
    <div className="bg-brand-offwhite px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-md rounded-xl border border-brand-gray200 bg-white p-6 shadow-soft">
        <p className="section-title text-sm text-brand-red">Statistiche anonime</p>
        <h1 className="font-heading uppercase tracking-wide mt-1 mb-3 text-3xl">Escludi le mie visite</h1>
        <p className="mb-6 text-sm leading-relaxed text-black/70">
          La pagina della campagna raccoglie statistiche anonime di utilizzo, senza cookie. Da qui puoi escludere le
          visite fatte da questo browser: la scelta vale solo su questo dispositivo e va ripetuta su ogni browser che
          usi.
        </p>
        <ExcludeToggle />
      </div>
    </div>
  );
}
