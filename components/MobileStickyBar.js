"use client";

import { useEffect, useRef } from "react";

// Barra fissa in basso, solo sotto lg. Finché è montata aggiunge spazio in fondo
// al body, così la barra non copre la parte finale del Footer, e imposta la
// variabile CSS --sticky-bar-h con la sua altezza, usata da BackToTop per
// restare sopra la barra.
export default function MobileStickyBar({ children }) {
  const barRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const root = document.documentElement;
    const previous = document.body.style.paddingBottom;

    const apply = () => {
      document.body.style.paddingBottom = mq.matches
        ? "calc(80px + env(safe-area-inset-bottom))"
        : previous;
      const height = mq.matches && barRef.current ? barRef.current.offsetHeight : 0;
      root.style.setProperty("--sticky-bar-h", `${height}px`);
    };

    apply();
    mq.addEventListener("change", apply);
    window.addEventListener("resize", apply);
    return () => {
      mq.removeEventListener("change", apply);
      window.removeEventListener("resize", apply);
      document.body.style.paddingBottom = previous;
      root.style.removeProperty("--sticky-bar-h");
    };
  }, []);

  return (
    <div ref={barRef} className="fixed inset-x-0 bottom-0 z-50 lg:hidden bg-white border-t border-brand-gray200 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
      {children}
    </div>
  );
}
