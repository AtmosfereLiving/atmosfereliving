import type { Metadata } from "next";
import Link from "next/link";
import { ContactLine, PolicyPage } from "@/components/store/PolicyPage";
import { BUSINESS, CUSTOM_LEAD_TIME } from "@/lib/site";
import { FLAT_SHIPPING, FREE_SHIPPING_THRESHOLD, inr } from "@/lib/utils";

export const metadata: Metadata = { title: "Terms of use" };

export default function Terms() {
  const operator = BUSINESS.legalName || BUSINESS.brand;
  return (
    <PolicyPage
      path="/policies/terms"
      title="Terms of use"
      intro={`These terms apply when you browse or buy from ${BUSINESS.brand}, operated by ${operator}. By using the site or placing an order, you agree to them.`}
      sections={[
        {
          heading: "Your account",
          body: <p>Keep your sign-in details private. You are responsible for orders placed from your account. We may suspend accounts that misuse the site.</p>,
        },
        {
          heading: "Products and prices",
          body: (
            <p>
              Prices are in Indian rupees and include GST. We show every product as accurately as we can, but colours and textures can look different on
              screens. If a price is listed in error, we may cancel the order and refund any amount paid.
            </p>
          ),
        },
        {
          heading: "Orders",
          body: (
            <p>
              An order is confirmed once we accept it and update its status. We may decline or cancel an order if a product is unavailable or details cannot
              be verified.
            </p>
          ),
        },
        {
          heading: "Shipping",
          body: (
            <>
              <ul>
                <li>We deliver across India. Ready pieces are usually delivered in 5–7 working days, depending on your city.</li>
                <li>Customised pieces are made for you and take {CUSTOM_LEAD_TIME} from the day the order and its details are confirmed.</li>
                <li>
                  Shipping is complimentary on orders of {inr(FREE_SHIPPING_THRESHOLD)} or more; orders below that carry a flat fee of {inr(FLAT_SHIPPING)}, shown
                  at checkout.
                </li>
                <li>Delivery dates are estimates. Remote locations, weather and transport delays can add time; we will keep you informed.</li>
                <li>Please check your order on delivery and report any damage within 48 hours with photos.</li>
              </ul>
              <p>
                The full details are in our <Link href="/policies/shipping">shipping policy</Link>.
              </p>
            </>
          ),
        },
        {
          heading: "Customised orders",
          body: (
            <p>
              Customised orders are discussed and confirmed with our team on WhatsApp. Once the size, polish, fabric and price are confirmed, the piece goes
              into production and takes {CUSTOM_LEAD_TIME}. Customised pieces cannot be cancelled or returned after production begins.
            </p>
          ),
        },
        {
          heading: "Customer support",
          body: <p>Our team is available {BUSINESS.hours}. Messages received outside these hours are answered on the next working day.</p>,
        },
        {
          heading: "Delivery, returns and refunds",
          body: (
            <p>
              See our <Link href="/policies/shipping">shipping policy</Link> and <Link href="/policies/returns">returns policy</Link>.
            </p>
          ),
        },
        {
          heading: "Designs and content",
          body: <p>Product designs, photos and text on this site belong to Atmosfere and may not be copied or reused without permission.</p>,
        },
        {
          heading: "Liability",
          body: <p>To the extent the law allows, our liability for any order is limited to the amount paid for that order.</p>,
        },
        {
          heading: "Governing law",
          body: <p>These terms are governed by the laws of {BUSINESS.jurisdiction}.</p>,
        },
        {
          heading: "Contact",
          needsContact: true,
          body: (
            <p>
              <ContactLine />
            </p>
          ),
        },
      ]}
    />
  );
}
