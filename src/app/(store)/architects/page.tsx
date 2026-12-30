import type { Metadata } from "next";
import { ProgrammePage } from "@/components/store/ProgrammePage";
import { EnquiryForm } from "@/components/store/EnquiryForm";
import { CUSTOM_LEAD_TIME } from "@/lib/site";

export const metadata: Metadata = {
  title: "For architects & interior designers",
  description: "The Atmosfere Living trade programme: trade pricing, custom sizes and finishes, and one point of contact for your projects.",
};

export default function Architects() {
  return (
    <ProgrammePage
      eyebrow="Calling all architects & interior designers"
      title="Specify Atmosfere for your next project."
      intro="Our trade programme is for architects, interior designers and design studios. Bring us a residence, a villa or a single room: we make the pieces to your drawing, finish and timeline."
      image="/vibes/bohemian.jpg"
      imageAlt="A styled corner with a cane chaise lounge, an arched floor lamp and a woven wall hanging"
      benefitsTitle="What you get as a trade partner."
      benefits={[
        ["Trade pricing", "Partner pricing on the whole collection, with project quotes for larger orders."],
        ["Made to your drawing", "Change the size, polish or fabric of any piece, or send us your own design to build."],
        ["One point of contact", "A single person at Atmosfere follows your order from the first drawing to delivery."],
        ["Drawings and samples", "Technical drawings for every piece, and polish and fabric samples for your client meetings."],
        ["Clear timelines", `Customised pieces are delivered in ${CUSTOM_LEAD_TIME}, and you are updated at each stage.`],
        ["Backed by Atmosfere Spaces", "The same team designs and builds turnkey interiors, so we understand how a site runs."],
      ]}
      steps={[
        ["Tell us about your studio", "Send your name, studio and the kind of projects you work on."],
        ["We set you up", "You receive trade pricing and your contact at Atmosfere."],
        ["Send a project", "Share the pieces, quantities and finishes. We reply with a quote, drawings and a timeline."],
      ]}
      formTitle="Join the trade programme"
      formIntro="Share a few details and continue the conversation with our team on WhatsApp."
    >
      <EnquiryForm
        subject="Trade programme enquiry"
        companyLabel="Studio / firm"
        topics={["Joining the trade programme", "A quote for a project", "Samples and drawings"]}
        messageHint="The project, the pieces you are considering, quantities and timeline"
      />
    </ProgrammePage>
  );
}
