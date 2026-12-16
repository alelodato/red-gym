This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load the Google Fonts [Inter](https://fonts.google.com/specimen/Inter) (body text), [Anton](https://fonts.google.com/specimen/Anton) (headings) and [Bebas Neue](https://fonts.google.com/specimen/Bebas+Neue) (display titles).

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Statistiche anonime della landing di Natale

La pagina `/regala-un-abbonamento` ha un tracker anonimo **senza cookie** (funziona anche quando l'utente rifiuta i cookie):

- il browser invia gli eventi (`pageview`, `scroll`, `engaged`, `cta_click`) a `/api/v` con `sendBeacon`;
- ogni visita ha un codice casuale tenuto solo in memoria: non vengono salvati cookie, IP o user agent;
- gli eventi finiscono nella tabella `landing_events` su Supabase;
- la dashboard protetta da password è su `/statistiche` (con export CSV);
- `/escludi-visite` permette di escludere il proprio browser (flag `rg_notrack` in localStorage).

### Configurazione

1. Crea un progetto Supabase in una **regione UE** (es. Frankfurt).
2. In *SQL Editor* esegui `supabase/landing_events.sql`. Per cancellare in automatico i dati più vecchi di 14 mesi, abilita l'estensione `pg_cron` e esegui anche il blocco commentato in fondo al file.
3. Su Vercel (*Settings → Environment Variables*) imposta:
   - `SUPABASE_URL`: URL del progetto (*Project Settings → API*);
   - `SUPABASE_SERVICE_ROLE_KEY`: chiave `service_role` (segreta, solo lato server);
   - `STATS_PASSWORD`: password della dashboard, almeno 16 caratteri;
   - `STATS_SECRET`: stringa casuale di almeno 32 caratteri (es. `openssl rand -hex 32`).
4. Usa Node.js 22 o superiore (*Settings → General → Node.js Version*): `@supabase/supabase-js` lo richiede.
5. Rifai il deploy, poi apri `/escludi-visite` dai tuoi dispositivi per non contare le tue visite.

Nota: i progetti Supabase gratuiti vanno in pausa dopo 7 giorni senza attività; durante la campagna il traffico li tiene attivi.

Test delle funzioni di calcolo: `npm test`.
