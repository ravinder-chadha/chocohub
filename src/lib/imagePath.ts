import type { SyntheticEvent } from "react";

const PLACEHOLDER_WEBP = "/images/menu/_placeholder.webp";
const PLACEHOLDER_SVG = "/images/menu/_placeholder.svg";

export function dishImageSrc(itemId: string): string {
  return `/images/menu/${itemId}.webp`;
}

export function onDishImageError(
  e: SyntheticEvent<HTMLImageElement, Event>
): void {
  const img = e.currentTarget;
  if (!img.src.includes("_placeholder.webp")) {
    img.src = PLACEHOLDER_WEBP;
    img.onerror = () => {
      img.onerror = null;
      img.src = PLACEHOLDER_SVG;
    };
  }
}