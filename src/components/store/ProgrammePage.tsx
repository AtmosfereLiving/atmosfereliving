import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { BUSINESS } from "@/lib/site";
import { img } from "@/lib/utils";

/** Building blocks for the trade, collaboration and membership pages. Each page arranges them its own way. */

/** Opening: words on the left, one photo on the right. */
export function ProgrammeHero({ eyebrow, title, intro, image, imageAlt, cta }: { eyebrow: string; title: string; intro: string; image: string; imageAlt: string; cta: string }) {
  return (
    <section className="container-lux grid items-center gap-10 py-12 md:py-20 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-6">
        <p className="eyebrow rise">{eyebrow}</p>
        <h1 className="display rise-2 mt-5 text-[clamp(2.4rem,4.6vw,4.5rem)]">{title}</h1>
        <p className="rise-3 mt-6 max-w-xl font-light leading-relaxed text-stone-600 md:text-lg">{intro}</p>
        <a href="#enquire" className="btn btn-dark rise-3 mt-9">
          {cta}
        </a>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-stone-100 lg:col-span-6 lg:aspect-[5/4]">
        <Image src={img(image, 1800)} alt={imageAlt} fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
      </div>
    </section>
  );
}

/** Benefits as a single row of fine-line icons, divided by hairlines (no boxes). */
export function IconRow({ items }: { items: [LucideIcon, string, string][] }) {
  return (
    <ul className="grid grid-cols-2 gap-y-10 border-y border-stone-200 py-10 sm:grid-cols-3 md:py-14 lg:grid-cols-5 lg:divide-x lg:divide-stone-200">
      {items.map(([Icon, title, body]) => (
        <li key={title} className="px-4 text-center md:px-7">
          <Icon size={30} strokeWidth={1.1} className="mx-auto text-accent" />
          <h3 className="mt-5 font-display text-lg leading-tight md:text-xl">{title}</h3>
          <p className="mx-auto mt-2 max-w-[15rem] text-sm font-light leading-relaxed text-stone-600">{body}</p>
        </li>
      ))}
    </ul>
  );
}

/** Steps along one line: a numbered dot on a rule, with the step under it. */
export function StepsLine({ steps }: { steps: [string, string][] }) {
  return (
    <ol className="grid gap-10 md:grid-cols-3 md:gap-0">
      {steps.map(([title, body], i) => (
        <li key={title} className="relative md:pr-10">
          <div className="flex items-center gap-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ink font-display text-lg">{i + 1}</span>
            <span className="hidden h-px flex-1 bg-stone-200 md:block" />
          </div>
          <h3 className="mt-6 font-display text-2xl">{title}</h3>
          <p className="mt-2 max-w-xs text-sm font-light leading-relaxed text-stone-600 md:text-base">{body}</p>
        </li>
      ))}
    </ol>
  );
}

/** The enquiry: a soft panel with the invitation on the left and the form on the right. */
export function EnquiryPanel({ title, intro, children, points }: { title: string; intro: string; children: React.ReactNode; points?: string[] }) {
  return (
    <section id="enquire" className="container-lux scroll-mt-[calc(var(--header-height)+16px)] pb-16 md:pb-24">
      <div className="grid grid-cols-1 gap-10 rounded-[26px] bg-stone-100 p-6 md:p-12 lg:grid-cols-12 lg:gap-16 lg:p-16">
        <div className="lg:col-span-5">
          <p className="eyebrow">Get in touch</p>
          <h2 className="display mt-4 text-[clamp(2rem,3.4vw,3.25rem)]">{title}</h2>
          <p className="mt-4 max-w-md font-light leading-relaxed text-stone-600">{intro}</p>
          {points && (
            <ul className="mt-8 space-y-3 text-sm text-stone-600">
              {points.map((p) => (
                <li key={p} className="flex gap-3">
                  <span className="mt-2 h-px w-5 shrink-0 bg-accent" />
                  {p}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-8 text-xs tracking-[0.18em] text-stone-400 uppercase">Support hours</p>
          <p className="mt-1 text-sm text-stone-600">{BUSINESS.hours}</p>
        </div>
        <div className="lg:col-span-7">{children}</div>
      </div>
    </section>
  );
}
