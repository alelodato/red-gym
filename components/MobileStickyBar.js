"use client";

import { useEffect } from "react";

// Barra fissa in basso, solo sotto lg. Finché è montata aggiunge spazio in fondo
// al body, così la barra non copre la parte finale del Footer.
export default function MobileStickyBar({ children }) {
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const previous = document.body.style.paddingBottom;

    const apply = () => {
      document.body.style.paddingBottom = mq.matches
        ? "calc(80px + env(safe-area-inset-bottom))"
        : previous;
    };

    apply();
    mq.addEventListener("change", apply);
    return () => {
      mq.removeEventListener("change", apply);
      document.body.style.paddingBottom = previous;
    };
  }, []);

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 lg:hidden bg-white border-t border-brand-gray200 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
      {children}
    </div>
  );
}
