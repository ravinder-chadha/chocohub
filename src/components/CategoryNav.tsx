import { useEffect, useRef } from "react";
import type { MenuCategory } from "../types/menu";

type CategoryNavProps = {
  categories: MenuCategory[];
  activeId: string;
  onSelect: (id: string) => void;
  searchOpen: boolean;
  onToggleSearch: () => void;
  query: string;
  onQueryChange: (value: string) => void;
};

export function CategoryNav({
  categories,
  activeId,
  onSelect,
  searchOpen,
  onToggleSearch,
  query,
  onQueryChange,
}: CategoryNavProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  return (
    <nav
      className="sticky top-[57px] z-30 border-b border-choco-200/80 bg-choco-50/95 backdrop-blur-md sm:top-[65px]"
      aria-label="Menu categories"
    >
      <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSearch}
            aria-expanded={searchOpen}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition ${
              searchOpen
                ? "bg-choco-800 text-white shadow-sm"
                : "bg-white text-choco-800 ring-1 ring-choco-300 hover:bg-choco-100"
            }`}
          >
            <SearchIcon />
            Search
          </button>
          <div className="min-w-0 flex-1 overflow-x-auto">
            <ul className="flex gap-2">
              {categories.map((cat) => {
                const isActive = cat.id === activeId;
                return (
                  <li key={cat.id} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelect(cat.id)}
                      className={`rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition ${
                        isActive
                          ? "bg-choco-800 text-white shadow-sm"
                          : "bg-white text-choco-700 ring-1 ring-choco-200 hover:bg-choco-100"
                      }`}
                    >
                      {cat.emoji ? `${cat.emoji} ` : ""}
                      {cat.title}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        {searchOpen && (
          <div className="relative mt-3">
            <label htmlFor="menu-search" className="sr-only">
              Search dishes
            </label>
            <input
              id="menu-search"
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") onToggleSearch();
              }}
              placeholder="Search dishes"
              className="w-full rounded-full bg-white py-2.5 pr-10 pl-4 text-sm text-choco-900 ring-1 ring-choco-300 outline-none placeholder:text-choco-400 focus:ring-2 focus:ring-choco-600"
            />
            {query && (
              <button
                type="button"
                onClick={() => onQueryChange("")}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-xs font-medium text-choco-500 hover:text-choco-800"
              >
                Clear
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="8.5" cy="8.5" r="5.25" />
      <path d="M12.5 12.5 17 17" strokeLinecap="round" />
    </svg>
  );
}
