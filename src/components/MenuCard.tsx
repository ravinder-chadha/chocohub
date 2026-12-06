import type { MenuItem } from "../types/menu";
import { dishImageSrc, onDishImageError } from "../lib/imagePath";

type MenuCardProps = {
  item: MenuItem;
  onSelect: () => void;
};

export function MenuCard({ item, onSelect }: MenuCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="group w-full overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-choco-200/80 transition hover:shadow-md hover:ring-choco-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-choco-600"
    >
      <div className="aspect-square overflow-hidden bg-choco-100">
        <img
          src={dishImageSrc(item.id)}
          alt={item.name}
          loading="lazy"
          decoding="async"
          onError={onDishImageError}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
      </div>
      <div className="px-3 py-2.5 sm:px-3.5 sm:py-3">
        <h3 className="line-clamp-2 text-sm font-medium leading-snug text-choco-900 sm:text-base">
          {item.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-choco-600 sm:text-sm">
          {item.description}
        </p>
      </div>
    </button>
  );
}