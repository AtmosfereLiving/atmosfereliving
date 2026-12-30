import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const CARDS = [
  {
    href: "/architects",
    eyebrow: "For architects & interior designers",
    title: "Specify Atmosfere for your projects.",
    body: "Trade pricing, custom sizes and finishes, drawings on request and one person who looks after your order.",
    cta: "Join the trade programme",
  },
  {
    href: "/collaborate",
    eyebrow: "Hospitality & bulk orders",
    title: "Furnishing a hotel, café or workspace?",
    body: "Ordering in quantity for a space? Tell us what you need and we will plan the pieces, pricing and delivery with you.",
    cta: "Contact us for bulk orders",
  },
  {
    href: "/membership",
    eyebrow: "Atmosfere Member",
    title: "One membership, across Spaces and Living.",
    body: "Monthly design services from Atmosfere Spaces, with member pricing on everything in Living.",
    cta: "See the membership",
  },
];

/** Three ways to work with us beyond a single order. */
export function TradeCards() {
  return (
    <section className="container-lux py-16 md:py-24">
      <div className="mb-8 md:mb-10">
        <p className="eyebrow">Work with us</p>
        <h2 className="display mt-3 text-[clamp(2rem,4vw,3.5rem)]">More than one piece.</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {CARDS.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="group flex min-h-[19rem] flex-col justify-between rounded-[18px] border border-stone-200 bg-ivory p-7 transition-[border-color,background-color] duration-500 hover:border-ink hover:bg-stone-100/70 md:p-9"
          >
            <div>
              <p className="text-[0.66rem] font-medium tracking-[0.24em] text-accent uppercase">{c.eyebrow}</p>
              <h3 className="display mt-5 text-2xl md:text-[1.9rem]">{c.title}</h3>
              <p className="mt-4 text-sm font-light leading-relaxed text-stone-600 md:text-base">{c.body}</p>
            </div>
            <span className="link-underline mt-8 self-start">
              {c.cta} <ArrowUpRight size={14} />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
