import type { Metadata } from "next";
import Image from "next/image";
import { Check } from "lucide-react";
import { EnquiryPanel, ProgrammeHero, StepsLine } from "@/components/store/ProgrammePage";
import { EnquiryForm } from "@/components/store/EnquiryForm";
import { img } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Collaborate",
  description: "Bulk orders for hotels, cafés and workspaces, and collaborations with Atmosfere Living.",
};

const pexels = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=2560`;

const WAYS: { title: string; body: string; image: string; alt: string }[] = [
  {
    title: "Hospitality",
    body: "Guest rooms, lobbies, restaurants and cafés.",
    image: "/vibes/maximalist.jpg",
    alt: "A richly styled lounge corner with a cane chaise and a brass floor lamp",
  },
  {
    title: "Workspaces & homes",
    body: "Offices, studios and complete homes, ordered together.",
    image: "https://images.unsplash.com/photo-1564078516393-cf04bd966897",
    alt: "A calm interior designed by Atmosfere Spaces",
  },
  {
    title: "Collaborations",
    body: "Shoots, styling, pop-ups and co-created pieces.",
    image: "/products/chaise-lounge-2.jpg",
    alt: "The Cane Chaise Lounge photographed in a studio setting",
  },
];

export default function Collaborate() {
  return (
    <>
      <ProgrammeHero
        eyebrow="Collaborate · Bulk & hospitality"
        title="Furnishing a space, or building something together?"
        intro="For hotels, cafés, workspaces and homes ordering in quantity, and for brands, stylists and creators who want to collaborate. Tell us what you are planning and we will take it from there."
        image={pexels(36777527)}
        imageAlt="A sofa with a wooden side table in a bright living room"
        cta="Contact us for bulk or collab"
      />

      {/* Three ways to work together, as photo tiles */}
      <section className="container-lux pb-16 md:pb-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
          <h2 className="display text-[clamp(2rem,3.6vw,3.25rem)]">Three ways we work together.</h2>
          <p className="max-w-sm text-sm font-light text-stone-600">Whichever it is, one team plans it with you from the first message to delivery.</p>
        </div>
        <ul className="grid gap-4 md:grid-cols-3">
          {WAYS.map((w, i) => (
            <li key={w.title} className="group relative aspect-[4/5] overflow-hidden rounded-[18px] bg-stone-100 md:aspect-[3/4]">
              <Image src={img(w.image, 1200)} alt={w.alt} fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition-transform duration-[1400ms] ease-lux group-hover:scale-[1.05]" />
              <span className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/65 to-transparent" />
              <span className="absolute left-4 top-4 rounded-full bg-ivory/85 px-2.5 py-1 text-[0.6rem] tracking-[0.22em] backdrop-blur">{String(i + 1).padStart(2, "0")}</span>
              <div className="absolute inset-x-5 bottom-5 text-ivory md:inset-x-7 md:bottom-7">
                <h3 className="font-display text-2xl md:text-3xl">{w.title}</h3>
                <p className="mt-1.5 text-sm text-ivory/85">{w.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* What a bulk order includes */}
      <section className="border-y border-stone-200">
        <div className="container-lux grid gap-10 py-16 md:py-24 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="eyebrow">Bulk orders</p>
            <h2 className="display mt-4 text-[clamp(2rem,3.6vw,3.25rem)]">Ordering for a whole space is a different job. We treat it like one.</h2>
          </div>
          <ul className="grid content-center gap-x-12 sm:grid-cols-2 lg:col-span-7">
            {[
              ["A project quote", "Pricing based on the pieces and the quantity, shared before anything is made."],
              ["Made for the space", "Sizes, polish and fabric adjusted to your interior."],
              ["Drawings for approval", "You sign off each piece before production."],
              ["Planned delivery", "Production and delivery scheduled around your site and opening date."],
              ["One team", "A single contact from enquiry to installation."],
              ["Turnkey, if you need it", "Atmosfere Spaces can design and build the interior alongside."],
            ].map(([k, v]) => (
              <li key={k} className="flex gap-4 border-b border-stone-200 py-5">
                <Check size={18} strokeWidth={1.4} className="mt-1 shrink-0 text-accent" />
                <div>
                  <h3 className="font-display text-xl">{k}</h3>
                  <p className="mt-1 text-sm font-light leading-relaxed text-stone-600">{v}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-lux py-16 md:py-24">
        <p className="eyebrow">How it works</p>
        <h2 className="display mb-12 mt-4 text-[clamp(2rem,3.6vw,3.25rem)]">From first message to delivery.</h2>
        <StepsLine
          steps={[
            ["Send your enquiry", "What the space is, the pieces you need and roughly how many."],
            ["We plan it with you", "Pieces, finishes, pricing and timeline, agreed before production."],
            ["Made and delivered", "Built in our workshop and delivered to your site."],
          ]}
        />
      </section>

      <EnquiryPanel title="Tell us about your space." intro="Share a few details and continue the conversation with our team on WhatsApp.">
        <EnquiryForm
          subject="Bulk / collaboration enquiry"
          companyLabel="Company / brand"
          topics={["Bulk order for hospitality", "Bulk order for a workspace", "Bulk order for a home", "A collaboration"]}
          messageHint="The space, the pieces you need, quantities and when you need them"
        />
      </EnquiryPanel>
    </>
  );
}
