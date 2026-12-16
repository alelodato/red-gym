"use client";

// Link con lo stesso stile di components/Button.js, più il tracciamento dei clic
// su window.dataLayer. Usato nella landing /regala-un-abbonamento.

const base =
  "inline-flex items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-semibold tracking-wide transition-colors";

const variants = {
  primary: "bg-brand-red text-white hover:bg-brand-redHover lg:shadow-soft overflow-hidden lg:transition-all duration-300 lg:hover:-translate-y-1 lg:hover:shadow-xl",
  outline: "border border-brand-red text-brand-red hover:bg-brand-red hover:text-brand-white lg:shadow-soft overflow-hidden lg:transition-all duration-300 lg:hover:-translate-y-1 lg:hover:shadow-xl",
  white: "border border-brand-white text-brand-white hover:bg-brand-white hover:text-brand-red lg:shadow-soft overflow-hidden lg:transition-all duration-300 lg:hover:-translate-y-1 lg:hover:shadow-xl",
};

function track(event, location) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, location });
}

export default function TrackedLink({
  href,
  event,
  location,
  variant = "primary",
  external = false,
  className = "",
  children,
}) {
  const externalProps = external ? { target: "_blank", rel: "noopener noreferrer" } : {};

  return (
    <a
      href={href}
      {...externalProps}
      // letto da components/VisitTracker.js per sapere quale pulsante è stato cliccato
      data-location={location || undefined}
      onClick={event ? () => track(event, location) : undefined}
      className={`${base} ${variants[variant]} ${className}`}
    >
      {children}
    </a>
  );
}
