"use client";

import { useActionState } from "react";
import { login } from "./actions";

export default function LoginForm({ configProblem }) {
  const [state, action, pending] = useActionState(login, { error: "" });

  return (
    <form action={action} className="flex flex-col gap-4">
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
      {(configProblem || state?.error) && (
        <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {configProblem || state.error}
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
