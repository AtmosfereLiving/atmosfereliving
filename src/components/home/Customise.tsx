import { CUSTOM_LEAD_TIME } from "@/lib/site";
import { WhatsAppLink } from "@/components/store/WhatsAppLink";

const POLISHES: [string, string][] = [
  ["Natural", "#c9a57a"],
  ["Walnut", "#5e3b24"],
  ["Black", "#26221f"],
];
const FABRICS: [string, string][] = [
  ["Suede", "#b9a48c"],
  ["Jacquard", "#7d8a86"],
];

const STEPS: [string, string][] = [
  ["Tell us what you have in mind", "Send the piece you like and what you would change: polish, fabric or size."],
  ["We confirm the details", "Our team shares the options, a drawing where needed, the price and the timeline."],
  ["Made for you", `Your piece is built in our workshop and delivered in ${CUSTOM_LEAD_TIME}.`],
];

/** Customisation: what can be changed, how it works, and the WhatsApp enquiry. */
export function Customise() {
  return (
    <section id="customise" className="scroll-mt-[var(--header-height)] border-y border-stone-200 bg-stone-100/60">
      <div className="container-lux grid grid-cols-1 gap-12 py-16 md:py-24 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="eyebrow">Customisation</p>
          <h2 className="display mt-4 text-[clamp(2rem,4vw,3.5rem)]">Made your way.</h2>
          <p className="mt-5 max-w-md font-light leading-relaxed text-stone-600">
            Every piece is made to order in acacia wood, so the finish is yours to choose. Want a different polish, another fabric or a size that fits your room?
            Chat with us and we will make it.
          </p>

          <div className="mt-9 space-y-6">
            <Swatches title="Polish" items={POLISHES} />
            <Swatches title="Fabric" items={FABRICS} />
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <WhatsAppLink text="Hello Atmosfere Living, I would like to get a piece customised. Here is what I have in mind:" className="btn btn-dark">
              Get it customised on WhatsApp
            </WhatsAppLink>
            <p className="text-xs text-stone-600">Customised pieces take {CUSTOM_LEAD_TIME}.</p>
          </div>
        </div>

        <ol className="grid content-center gap-px overflow-hidden rounded-[18px] border border-stone-200 bg-stone-200 lg:col-span-7">
          {STEPS.map(([title, body], i) => (
            <li key={title} className="flex gap-6 bg-ivory p-6 md:gap-10 md:p-9">
              <span className="font-display text-3xl text-accent md:text-4xl">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="font-display text-xl md:text-2xl">{title}</h3>
                <p className="mt-2 max-w-md text-sm font-light leading-relaxed text-stone-600 md:text-base">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Swatches({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <div>
      <p className="text-[0.68rem] font-medium tracking-[0.22em] text-stone-600 uppercase">{title}</p>
      <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-3">
        {items.map(([label, colour]) => (
          <li key={label} className="flex items-center gap-2.5 text-sm">
            <span className="h-7 w-7 rounded-full shadow-[0_0_0_1px_var(--color-stone-200)]" style={{ backgroundColor: colour }} />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}
