import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DayNightImage, DayNightToggle, type Light } from "@/components/daynight/DayNight";
import { WhatsAppLink } from "@/components/store/WhatsAppLink";

/** The lamp in the hero photo: it comes on after sunset. */
const HERO = { image: "/vibes/modern-minimal.jpg", lights: [{ x: 16, y: 28, rx: 46, ry: 52 }] as Light[] };

/**
 * Living hero: a calm split layout. Words on the left; on the right one styled corner whose
 * lighting follows the visitor's clock (lamp off by day, on after sunset).
 */
export function LivingHero() {
  return (
    <section className="container-lux grid items-center gap-10 pb-12 pt-[calc(var(--header-height)+2rem)] lg:min-h-[100svh] lg:grid-cols-12 lg:gap-16 lg:pb-16">
      <div className="lg:col-span-5">
        <p className="eyebrow rise">Atmosfere Living · The first collection</p>
        <h1 className="display rise-2 mt-5 text-[clamp(2.4rem,4.4vw,4.5rem)]">Furniture made to order, styled corner by corner.</h1>
        <p className="rise-3 mt-6 max-w-md font-light leading-relaxed text-stone-600 md:text-lg">
          Solid wood and hand-woven cane, shaped by our own workshop. Choose a piece as it is, or have it finished in your polish and fabric.
        </p>
        <div className="rise-3 mt-9 flex flex-wrap items-center gap-3">
          <Link href="/shop" className="btn btn-dark">
            Shop the collection <ArrowRight size={14} />
          </Link>
          <WhatsAppLink text="Hello Atmosfere Living, I would like to get a piece customised." className="btn btn-outline">
            Get it customised
          </WhatsAppLink>
        </div>
        <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-stone-200 pt-6 text-sm">
          {[
            ["Made to order", "In our own workshop"],
            ["Your finish", "Polish and fabric"],
            ["Across India", "Delivered to your door"],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="font-display text-base leading-tight md:text-lg">{k}</dt>
              <dd className="mt-1 text-xs text-stone-600">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="lg:col-span-7">
        <div className="relative aspect-[10/9] w-full overflow-hidden rounded-[22px] bg-stone-100 lg:max-h-[min(calc(100svh-var(--header-height)-5rem),820px)]">
          <DayNightImage
            src={HERO.image}
            alt="A cane chaise lounge beside a floor lamp in a calm, neutral corner"
            fill
            priority
            sizes="(min-width:1024px) 58vw, 100vw"
            className="object-cover object-[50%_70%]"
            lights={HERO.lights}
          />
          <DayNightToggle className="absolute bottom-4 right-4 md:bottom-5 md:right-5" />
          <Link
            href="/products/cane-chaise-lounge"
            className="group absolute bottom-4 left-4 flex items-center gap-3 rounded-full bg-ivory/85 py-2 pl-4 pr-2 text-sm backdrop-blur md:bottom-5 md:left-5"
          >
            <span className="font-display">Cane Chaise Lounge</span>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-ink text-ivory transition-transform duration-500 group-hover:translate-x-0.5">
              <ArrowRight size={13} />
            </span>
          </Link>
        </div>
        <p className="mt-3 text-xs text-stone-400">The lighting follows your clock: lamps off by day, on after sunset.</p>
      </div>
    </section>
  );
}
