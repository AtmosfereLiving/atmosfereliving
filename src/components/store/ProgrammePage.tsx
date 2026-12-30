import Image from "next/image";
import { BUSINESS } from "@/lib/site";
import { img } from "@/lib/utils";

/**
 * Shared layout for the trade, collaboration and membership pages:
 * an opening with one photo, a row of benefits, how it works, then the enquiry form.
 */
export function ProgrammePage({
  eyebrow,
  title,
  intro,
  image,
  imageAlt,
  benefitsTitle,
  benefits,
  stepsTitle = "How it works",
  steps,
  formTitle,
  formIntro,
  children,
  aside,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  image: string;
  imageAlt: string;
  benefitsTitle: string;
  benefits: [string, string][];
  stepsTitle?: string;
  steps: [string, string][];
  formTitle: string;
  formIntro: string;
  /** The enquiry form. */
  children: React.ReactNode;
  /** Optional extra block under the benefits. */
  aside?: React.ReactNode;
}) {
  return (
    <>
      <section className="container-lux grid items-center gap-10 py-12 md:py-20 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6">
          <p className="eyebrow rise">{eyebrow}</p>
          <h1 className="display rise-2 mt-5 text-[clamp(2.4rem,4.6vw,4.5rem)]">{title}</h1>
          <p className="rise-3 mt-6 max-w-xl font-light leading-relaxed text-stone-600 md:text-lg">{intro}</p>
          <a href="#enquire" className="btn btn-dark rise-3 mt-9">
            {formTitle}
          </a>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-stone-100 lg:col-span-6 lg:aspect-[5/4]">
          <Image src={img(image, 1800)} alt={imageAlt} fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
        </div>
      </section>

      <section className="border-y border-stone-200 bg-stone-100/60">
        <div className="container-lux py-16 md:py-24">
          <h2 className="display max-w-2xl text-[clamp(1.9rem,3.4vw,3rem)]">{benefitsTitle}</h2>
          <ul className={`mt-10 grid gap-px overflow-hidden rounded-[18px] border border-stone-200 bg-stone-200 sm:grid-cols-2${benefits.length % 3 === 0 ? " lg:grid-cols-3" : ""}`}>
            {benefits.map(([k, v]) => (
              <li key={k} className="bg-ivory p-7 md:p-8">
                <h3 className="font-display text-xl">{k}</h3>
                <p className="mt-2 text-sm font-light leading-relaxed text-stone-600">{v}</p>
              </li>
            ))}
          </ul>
          {aside}
        </div>
      </section>

      <section className="container-lux grid gap-12 py-16 md:py-24 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow">{stepsTitle}</p>
          <ol className="mt-8 space-y-8">
            {steps.map(([k, v], i) => (
              <li key={k} className="flex gap-6">
                <span className="font-display text-2xl text-accent">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="font-display text-xl">{k}</h3>
                  <p className="mt-1.5 text-sm font-light leading-relaxed text-stone-600">{v}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div id="enquire" className="scroll-mt-[calc(var(--header-height)+24px)] lg:col-span-7">
          <h2 className="display text-[clamp(1.9rem,3vw,2.75rem)]">{formTitle}</h2>
          <p className="mb-7 mt-3 max-w-lg font-light text-stone-600">{formIntro}</p>
          {children}
          <p className="mt-4 text-xs text-stone-600">Support hours: {BUSINESS.hours}.</p>
        </div>
      </section>
    </>
  );
}
