import type { Metadata } from "next";
import Image from "next/image";
import { BadgePercent, Clock3, PencilRuler, SwatchBook, UserRound } from "lucide-react";
import { EnquiryPanel, IconRow, ProgrammeHero, StepsLine } from "@/components/store/ProgrammePage";
import { EnquiryForm } from "@/components/store/EnquiryForm";
import { CUSTOM_LEAD_TIME } from "@/lib/site";

export const metadata: Metadata = {
  title: "For architects & interior designers",
  description: "The Atmosfere Living trade programme: trade pricing, custom sizes and finishes, and one point of contact for your projects.",
};

export default function Architects() {
  return (
    <>
      <ProgrammeHero
        eyebrow="Calling all architects & interior designers"
        title="Specify Atmosfere for your next project."
        intro="Our trade programme is for architects, interior designers and design studios. Bring us a residence, a villa or a single room: we make the pieces to your drawing, finish and timeline."
        image="/vibes/bohemian.jpg"
        imageAlt="A styled corner with a cane chaise lounge, an arched floor lamp and a woven wall hanging"
        cta="Join the trade programme"
      />

      {/* Benefits: one row of icons */}
      <section className="container-lux pb-16 md:pb-24">
        <IconRow
          items={[
            [BadgePercent, "Trade pricing", "Partner pricing on the whole collection."],
            [PencilRuler, "Made to your drawing", "Any size, or your own design built for you."],
            [UserRound, "One point of contact", "One person follows your order to delivery."],
            [SwatchBook, "Samples & drawings", "Polish and fabric samples for client meetings."],
            [Clock3, "Clear timelines", `Customised pieces in ${CUSTOM_LEAD_TIME}.`],
          ]}
        />
      </section>

      {/* From drawing to piece */}
      <section className="bg-stone-100/70">
        <div className="container-lux grid items-center gap-10 py-16 md:py-24 lg:grid-cols-12 lg:gap-16">
          <div className="grid grid-cols-2 gap-3 md:gap-4 lg:col-span-7">
            <figure className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-[#faf8f4]">
              <Image src="/products/cane-armchair-drawing.jpg" alt="Technical drawing of the Cane Armchair, side and top views" fill sizes="(min-width:1024px) 28vw, 50vw" className="scale-[1.3] object-contain" />
              <figcaption className="absolute left-4 top-4 text-[0.62rem] tracking-[0.22em] text-stone-600 uppercase">The drawing</figcaption>
            </figure>
            <figure className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-stone-200">
              <Image src="/products/cane-armchair-1.jpg" alt="The finished Cane Armchair" fill sizes="(min-width:1024px) 28vw, 50vw" className="object-cover" />
              <figcaption className="absolute left-4 top-4 rounded-full bg-ivory/85 px-3 py-1 text-[0.62rem] tracking-[0.22em] uppercase backdrop-blur">The piece</figcaption>
            </figure>
          </div>
          <div className="lg:col-span-5">
            <p className="eyebrow">From drawing to piece</p>
            <h2 className="display mt-4 text-[clamp(2rem,3.6vw,3.25rem)]">Every piece starts as a drawing. Yours can too.</h2>
            <p className="mt-5 max-w-md font-light leading-relaxed text-stone-600">
              Each piece in the collection has a dimensioned drawing you can drop into your plans. Need it wider, lower or in another finish? Mark up the drawing
              and our workshop builds to it.
            </p>
            <ul className="mt-8 divide-y divide-stone-200 border-y border-stone-200 text-sm">
              {[
                ["Sizes", "Adjusted to your layout"],
                ["Wood & polish", "Acacia, in natural, walnut or black"],
                ["Upholstery", "Suede or jacquard"],
              ].map(([k, v]) => (
                <li key={k} className="flex justify-between gap-6 py-3.5">
                  <span className="text-[0.68rem] tracking-[0.2em] text-stone-600 uppercase">{k}</span>
                  <span className="text-right">{v}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="container-lux py-16 md:py-24">
        <p className="eyebrow">How it works</p>
        <h2 className="display mb-12 mt-4 text-[clamp(2rem,3.6vw,3.25rem)]">Three steps to your first project.</h2>
        <StepsLine
          steps={[
            ["Tell us about your studio", "Send your name, studio and the kind of projects you work on."],
            ["We set you up", "You receive trade pricing and your contact at Atmosfere."],
            ["Send a project", "Share the pieces, quantities and finishes. We reply with a quote, drawings and a timeline."],
          ]}
        />
      </section>

      <EnquiryPanel
        title="Join the trade programme."
        intro="Share a few details and continue the conversation with our team on WhatsApp."
        points={["For architects, interior designers and design studios", "Project quotes for larger orders", "Backed by the Atmosfere Spaces design-and-build team"]}
      >
        <EnquiryForm
          subject="Trade programme enquiry"
          companyLabel="Studio / firm"
          topics={["Joining the trade programme", "A quote for a project", "Samples and drawings"]}
          messageHint="The project, the pieces you are considering, quantities and timeline"
        />
      </EnquiryPanel>
    </>
  );
}
