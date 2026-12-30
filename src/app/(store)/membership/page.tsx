import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { ProgrammePage } from "@/components/store/ProgrammePage";
import { EnquiryForm } from "@/components/store/EnquiryForm";
import { SPACES_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Atmosfere Member",
  description: "One membership across Atmosfere Spaces and Atmosfere Living: monthly design services and member pricing on furniture.",
};

export default function Membership() {
  return (
    <ProgrammePage
      eyebrow="Atmosfere Member"
      title="One membership, across Spaces and Living."
      intro="Become an Atmosfere member at atmosfere.in and your home gets a design team on call every month, with member pricing on everything in Living."
      image="https://images.unsplash.com/photo-1564078516393-cf04bd966897"
      imageAlt="An interior designed by Atmosfere Spaces"
      benefitsTitle="What membership includes."
      benefits={[
        ["Monthly services from Spaces", "A set amount of design and styling work for your home every month, from the Atmosfere Spaces team."],
        ["A clear monthly allowance", "Each plan states how much can be done in a month, so you always know what is included."],
        ["Member pricing on Living", "A member discount on furniture and decor from Atmosfere Living, applied to your account."],
        ["One account for both", "Sign in once and move between atmosfere.in and Atmosfere Living with the same membership."],
      ]}
      aside={
        <a href={SPACES_URL} className="link-underline mt-10">
          Membership is managed at atmosfere.in <ArrowUpRight size={14} />
        </a>
      }
      stepsTitle="How membership works"
      steps={[
        ["Join at atmosfere.in", "Choose a monthly plan with Atmosfere Spaces."],
        ["Use your services each month", "Book design and styling work up to your plan's monthly allowance."],
        ["Shop Living as a member", "Your member discount is applied when you sign in to Atmosfere Living."],
      ]}
      formTitle="Ask about membership"
      formIntro="Tell us about your home and we will share the plans with you on WhatsApp."
    >
      <EnquiryForm subject="Membership enquiry" companyLabel="Home type (apartment, villa…)" messageHint="What you would like help with at home" />
    </ProgrammePage>
  );
}
