import { Drawer } from "vaul";
import type { SelectedDish } from "../types/menu";
import { whatsappUrl } from "../config/site";
import { dishImageSrc, onDishImageError } from "../lib/imagePath";

type DishDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dish: SelectedDish | null;
};

export function DishDrawer({ open, onOpenChange, dish }: DishDrawerProps) {
  if (!dish) return null;

  const bookText = `Hi! I'd like to order: ${dish.item.name} (${dish.category.title}).`;

  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-choco-950/40" />
        <Drawer.Content className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85vh] flex-col rounded-t-3xl bg-white outline-none sm:mx-auto sm:max-w-lg">
          <div className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-choco-200" />
          <div className="overflow-y-auto px-5 pt-4 pb-8">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-choco-100">
              <img
                src={dishImageSrc(dish.item.id)}
                alt={dish.item.name}
                onError={onDishImageError}
                className="h-full w-full object-cover"
              />
            </div>
            {dish.groupTitle && (
              <p className="mt-4 text-xs font-semibold tracking-widest text-choco-500 uppercase">
                {dish.groupTitle}
              </p>
            )}
            <Drawer.Title className="font-display mt-1 text-2xl font-semibold text-choco-900">
              {dish.item.name}
            </Drawer.Title>
            <p className="mt-1 text-sm text-choco-600">{dish.category.title}</p>
            <p className="mt-4 text-sm leading-relaxed text-choco-700">
              {dish.category.description}
            </p>
            <a
              href={whatsappUrl(bookText)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex w-full items-center justify-center rounded-full bg-choco-800 py-3 text-sm font-semibold text-white transition hover:bg-choco-700"
            >
              Book on WhatsApp
            </a>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}