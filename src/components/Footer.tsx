import { site, telUrl } from "../config/site";

export function Footer() {
  return (
    <footer className="mt-8 border-t border-choco-200 bg-choco-100/50 pb-28 sm:pb-12">
      <div className="mx-auto max-w-6xl px-4 py-10 text-center sm:px-6">
        <p className="font-display text-xl font-medium text-choco-800">
          Made with care, served with love.
        </p>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-choco-600">
          Every bake is 100% eggless and made fresh to order. Customisations are
          welcome, and healthier versions can be prepared on request.
        </p>
        <p className="mt-6 font-display text-lg text-choco-900">{site.name}</p>
        <p className="text-xs tracking-[0.2em] text-choco-500 uppercase">
          {site.subtitle}
        </p>
        <p className="mt-4 text-sm text-choco-600">
          <a href={telUrl()} className="underline-offset-2 hover:underline">
            {site.phoneE164}
          </a>
        </p>
        <p className="mt-6 text-xs text-choco-500">
          Menu images may be illustrative stock photos.{" "}
          <a href="/attribution.html" className="underline-offset-2 hover:underline">
            Image credits
          </a>
        </p>
      </div>
    </footer>
  );
}