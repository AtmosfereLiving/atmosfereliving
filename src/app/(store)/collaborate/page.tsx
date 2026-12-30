import type { Metadata } from "next";
import { ProgrammePage } from "@/components/store/ProgrammePage";
import { EnquiryForm } from "@/components/store/EnquiryForm";

export const metadata: Metadata = {
  title: "Collaborate",
  description: "Bulk orders for hotels, cafés and workspaces, and collaborations with Atmosfere Living.",
};

const pexels = (id: number) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=2560`;

export default function Collaborate() {
  return (
    <ProgrammePage
      eyebrow="Collaborate · Bulk & hospitality"
      title="Furnishing a space, or building something together?"
      intro="For hotels, cafés, workspaces and homes ordering in quantity, and for brands, stylists and creators who want to collaborate. Tell us what you are planning and we will take it from there."
      image={pexels(36777527)}
      imageAlt="A sofa with a wooden side table in a bright living room"
      benefitsTitle="Bulk orders and collaborations, handled by one team."
      benefits={[
        ["Hospitality & spaces", "Guest rooms, lobbies, cafés and offices: pieces made in the quantity your space needs."],
        ["Bulk pricing", "A project quote based on the pieces and the quantity, shared before anything is made."],
        ["Made for the space", "Sizes, polish and fabric adjusted to your interior, with drawings for approval."],
        ["Planned delivery", "Production and delivery scheduled around your site and opening date."],
        ["Collaborations", "Shoots, styling projects, pop-ups and co-created pieces with designers and brands."],
        ["Turnkey, if you need it", "Atmosfere Spaces can design and build the complete interior alongside the furniture."],
      ]}
      steps={[
        ["Send your enquiry", "What the space is, the pieces you need and roughly how many."],
        ["We plan it with you", "Pieces, finishes, pricing and timeline, agreed before production."],
        ["Made and delivered", "Built in our workshop and delivered to your site."],
      ]}
      formTitle="Contact us for bulk or collab"
      formIntro="Share a few details and continue the conversation with our team on WhatsApp."
    >
      <EnquiryForm
        subject="Bulk / collaboration enquiry"
        companyLabel="Company / brand"
        topics={["Bulk order for hospitality", "Bulk order for a workspace", "Bulk order for a home", "A collaboration"]}
        messageHint="The space, the pieces you need, quantities and when you need them"
      />
    </ProgrammePage>
  );
}
