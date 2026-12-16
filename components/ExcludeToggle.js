"use client";

import { useEffect, useState } from "react";
import { isExcluded, setExcluded } from "@/lib/visit-client";

export default function ExcludeToggle() {
  const [excluded, setState] = useState(null); // null = non ancora letto

  useEffect(() => {
    setState(isExcluded());
  }, []);

  if (excluded === null) {
    return <p className="text-sm text-black/60">Verifica in corso…</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      <p role="status" className="text-base">
        Stato su questo browser:{" "}
        <strong className={excluded ? "text-brand-red" : "text-brand-black"}>
          {excluded ? "visite escluse dalle statistiche" : "tracciamento anonimo attivo"}
        </strong>
      </p>
      <button
        type="button"
        onClick={() => setState(setExcluded(!excluded))}
        className="w-full rounded-md bg-brand-red px-8 py-4 text-sm font-semibold tracking-wide text-white transition-colors hover:bg-brand-redHover sm:w-auto"
      >
        {excluded ? "Riattiva il conteggio delle mie visite" : "Escludi le mie visite"}
      </button>
    </div>
  );
}
