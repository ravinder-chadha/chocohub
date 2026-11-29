import { site } from "../config/site";

export function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-8 text-center sm:px-6 sm:py-12">
      <p className="font-display text-2xl font-medium text-choco-800 sm:text-3xl">
        {site.heroLine}
      </p>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-choco-600 sm:text-base">
        {site.tagline}
      </p>
      <p className="mt-2 text-xs tracking-wide text-choco-500">
        Made fresh to order · 100% eggless · Fully customisable
      </p>
    </section>
  );
}