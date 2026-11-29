export const site = {
  name: "The Choco Hub Co.",
  subtitle: "Bakery • Desserts • More",
  tagline: "Thoughtfully baked. Beautifully made. Always eggless.",
  heroLine: "A little something for every craving",
  phoneE164: "+918283994635",
  whatsappE164: "918283994635",
  bookMessage: "Hi! I'd like to place an order from The Choco Hub Co. menu.",
} as const;

export function telUrl(): string {
  return `tel:${site.phoneE164}`;
}

export function whatsappUrl(text?: string): string {
  const message = text ?? site.bookMessage;
  return `https://wa.me/${site.whatsappE164}?text=${encodeURIComponent(message)}`;
}