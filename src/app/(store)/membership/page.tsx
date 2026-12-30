import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { EnquiryPanel, ProgrammeHero, StepsLine } from "@/components/store/ProgrammePage";
import { EnquiryForm } from "@/components/store/EnquiryForm";
import { Logo } from "@/components/Logo";
import { SPACES_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Atmosfere Member",
  description: "One membership across Atmosfere Spaces and Atmosfere Living: monthly design services and member pricing on furniture.",
};

export default function Membership() {
  return (
    <>
      <ProgrammeHero
        eyebrow="Atmosfere Member"
        title="One membership, across Spaces and Living."
        intro="Become an Atmosfere member at atmosfere.in and your home gets a design team on call every month, with member pricing on everything in Living."
        image="https://images.unsplash.com/photo-1564078516393-cf04bd966897"
        imageAlt="An interior designed by Atmosfere Spaces"
        cta="Ask about membership"
      />

      {/* The membership, shown as a card, with what it unlocks on each side */}
      <section className="bg-stone-100/70">
        <div className="container-lux grid items-center gap-12 py-16 md:py-24 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="relative mx-auto aspect-[1.586] w-full max-w-md rotate-[-2deg] overflow-hidden rounded-[22px] border border-stone-200 bg-ivory p-7 shadow-[0_40px_80px_-40px_rgba(43,40,37,0.45)] md:p-9">
              <span aria-hidden className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-accent/30" />
              <span aria-hidden className="absolute -right-6 -top-6 h-36 w-36 rounded-full border border-accent/30" />
              <Logo className="h-5 md:h-6" />
              <p className="absolute bottom-7 left-7 md:bottom-9 md:left-9">
                <span className="block text-[0.6rem] tracking-[0.3em] text-accent uppercase">Member</span>
                <span className="display mt-1 block text-2xl md:text-3xl">Atmosfere Member</span>
              </p>
              <p className="absolute bottom-7 right-7 text-right text-[0.6rem] leading-relaxed tracking-[0.22em] text-stone-600 uppercase md:bottom-9 md:right-9">
                Spaces
                <br />
                Living
              </p>
            </div>
          </div>

          <div className="grid gap-px overflow-hidden rounded-[18px] border border-stone-200 bg-stone-200 sm:grid-cols-2 lg:col-span-7">
            <Side
              place="At Atmosfere Spaces"
              domain="atmosfere.in"
              points={["Design and styling services for your home, every month", "A clear monthly allowance: each plan states how much can be done", "Billed monthly"]}
            />
            <Side
              place="At Atmosfere Living"
              domain="this store"
              points={["Member discount on furniture and decor", "Applied to your account when you sign in", "One sign-in for both sites"]}
            />
          </div>
        </div>
      </section>

      <section className="container-lux py-16 md:py-24">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">How membership works</p>
            <h2 className="display mt-4 text-[clamp(2rem,3.6vw,3.25rem)]">Join once. Use it in both places.</h2>
          </div>
          <a href={SPACES_URL} className="link-underline">
            Membership is managed at atmosfere.in <ArrowUpRight size={14} />
          </a>
        </div>
        <StepsLine
          steps={[
            ["Join at atmosfere.in", "Choose a monthly plan with Atmosfere Spaces."],
            ["Use your services each month", "Book design and styling work up to your plan's monthly allowance."],
            ["Shop Living as a member", "Your member discount is applied when you sign in to Atmosfere Living."],
          ]}
        />
      </section>

      <EnquiryPanel title="Ask about membership." intro="Tell us about your home and we will share the plans with you on WhatsApp.">
        <EnquiryForm subject="Membership enquiry" companyLabel="Home type (apartment, villa…)" messageHint="What you would like help with at home" />
      </EnquiryPanel>
    </>
  );
}

function Side({ place, domain, points }: { place: string; domain: string; points: string[] }) {
  return (
    <div className="bg-ivory p-7 md:p-9">
      <p className="text-[0.62rem] tracking-[0.26em] text-stone-400 uppercase">{domain}</p>
      <h3 className="display mt-2 text-2xl md:text-[1.75rem]">{place}</h3>
      <ul className="mt-6 space-y-4 text-sm font-light leading-relaxed text-stone-600 md:text-base">
        {points.map((p) => (
          <li key={p} className="flex gap-3">
            <span className="mt-[0.7em] h-px w-5 shrink-0 bg-accent" />
            {p}
          </li>
        ))}
      </ul>
    </div>
  );
}
