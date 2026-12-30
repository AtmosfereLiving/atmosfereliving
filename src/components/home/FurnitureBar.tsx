import Link from "next/link";

/** Every kind of piece in one line: the quick way into the catalogue. */
const TYPES: [string, string][] = [
  ["/shop", "All furniture"],
  ["/shop?q=lounge", "Lounge chairs"],
  ["/shop?q=armchair", "Armchairs"],
  ["/shop?q=table", "Side tables"],
  ["/shop?category=lighting", "Lighting"],
  ["/shop?category=decor", "Decor"],
  ["/shop?category=textiles", "Textiles"],
  ["/shop?category=wall-art", "Wall art"],
  ["/vibes", "Shop by vibe"],
];

export function FurnitureBar() {
  return (
    <nav aria-label="Browse furniture" className="border-y border-stone-200 bg-ivory">
      <ul className="container-lux flex items-center gap-x-8 overflow-x-auto py-4 [scrollbar-width:none] md:justify-between md:gap-x-6 [&::-webkit-scrollbar]:hidden">
        {TYPES.map(([href, label], i) => (
          <li key={href} className="shrink-0">
            <Link
              href={href}
              className={
                i === 0
                  ? "rounded-full bg-ink px-4 py-2 text-[0.68rem] font-medium tracking-[0.2em] text-ivory uppercase transition-colors hover:bg-accent"
                  : "text-[0.68rem] font-medium tracking-[0.2em] text-stone-600 uppercase transition-colors hover:text-ink"
              }
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
