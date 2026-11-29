import type { MenuCategory } from "../types/menu";
import type { SelectedDish } from "../types/menu";
import { MenuCard } from "./MenuCard";

type MenuSectionProps = {
  category: MenuCategory;
  sectionRef: (el: HTMLElement | null) => void;
  onSelectDish: (dish: SelectedDish) => void;
};

export function MenuSection({
  category,
  sectionRef,
  onSelectDish,
}: MenuSectionProps) {
  return (
    <section
      id={`category-${category.id}`}
      ref={sectionRef}
      className="scroll-mt-32 border-t border-choco-200/60 py-8 first:border-t-0 sm:scroll-mt-36"
    >
      <div className="mb-6">
        <h2 className="font-display text-2xl font-semibold text-choco-900 sm:text-3xl">
          {category.emoji ? `${category.emoji} ` : ""}
          {category.title}
        </h2>
      </div>
      <div className="space-y-8">
        {category.groups.map((group) => (
          <div key={group.title}>
            {category.groups.length > 1 && (
              <h3 className="mb-3 text-xs font-semibold tracking-widest text-choco-500 uppercase">
                {group.title}
              </h3>
            )}
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {group.items.map((item) => (
                <li key={item.id}>
                  <MenuCard
                    item={item}
                    onSelect={() =>
                      onSelectDish({
                        item,
                        category,
                        groupTitle:
                          category.groups.length > 1 ? group.title : undefined,
                      })
                    }
                  />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}