import { site } from "../config/site";
import { ActionBar } from "./ActionBar";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-choco-200/80 bg-choco-50/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="min-w-0">
          <p className="font-display text-xl font-semibold tracking-tight text-choco-900 sm:text-2xl">
            {site.name}
          </p>
          <p className="truncate text-xs tracking-[0.2em] text-choco-600 uppercase sm:text-sm">
            {site.subtitle}
          </p>
        </div>
        <div className="hidden shrink-0 sm:block">
          <ActionBar variant="header" />
        </div>
      </div>
    </header>
  );
}