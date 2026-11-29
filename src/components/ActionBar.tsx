import { site, telUrl, whatsappUrl } from "../config/site";

type ActionBarProps = {
  variant?: "header" | "fixed";
  bookMessage?: string;
};

export function ActionBar({ variant = "fixed", bookMessage }: ActionBarProps) {
  const waUrl = whatsappUrl(bookMessage);

  const base =
    "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition active:scale-[0.98]";

  const callClass =
    variant === "fixed"
      ? `${base} flex-1 bg-white text-choco-900 shadow-md ring-1 ring-choco-200`
      : `${base} bg-white text-choco-900 ring-1 ring-choco-200`;

  const bookClass =
    variant === "fixed"
      ? `${base} flex-1 bg-choco-800 text-white shadow-md`
      : `${base} bg-choco-800 text-white`;

  if (variant === "fixed") {
    return (
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-choco-200 bg-choco-50/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:hidden">
        <div className="mx-auto flex max-w-lg gap-3">
          <a href={telUrl()} className={callClass}>
            Call
          </a>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={bookClass}
          >
            Book
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <a href={telUrl()} className={callClass}>
        Call {site.phoneE164.replace("+91", "+91 ")}
      </a>
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={bookClass}
      >
        Book
      </a>
    </div>
  );
}