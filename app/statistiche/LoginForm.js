"use client";

import { useState } from "react";

// Modulo classico (POST a /statistiche/accesso): non dipende da Server Actions,
// quindi non si rompe se la pagina era aperta da prima di un nuovo deploy.
export default function LoginForm({ message }) {
  const [pending, setPending] = useState(false);

  return (
    <form
      method="post"
      action="/statistiche/accesso"
      onSubmit={() => setPending(true)}
      className="flex flex-col gap-4"
    >
      <label htmlFor="stats-password" className="section-title text-sm text-brand-red">
        Password
      </label>
      <input
        id="stats-password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className="w-full rounded-md border border-brand-gray200 bg-white px-4 py-3 text-base focus:border-brand-red focus:outline-none"
      />
      {message && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-brand-red px-5 py-3 text-sm font-semibold tracking-wide text-white transition-colors hover:bg-brand-redHover disabled:opacity-60"
      >
        {pending ? "Verifica…" : "Entra"}
      </button>
    </form>
  );
}
