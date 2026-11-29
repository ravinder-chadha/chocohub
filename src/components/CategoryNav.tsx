import type { MenuCategory } from "../types/menu";

type CategoryNavProps = {
  categories: MenuCategory[];
  activeId: string;
  onSelect: (id: string) => void;
};

export function CategoryNav({
  categories,
  activeId,
  onSelect,
}: CategoryNavProps) {
  return (
    <nav
      className="sticky top-[57px] z-30 border-b border-choco-200/80 bg-choco-50/95 backdrop-blur-md sm:top-[65px]"
      aria-label="Menu categories"
    >
      <div className="mx-auto max-w-6xl overflow-x-auto px-4 py-3 sm:px-6">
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
    </nav>
  );
}