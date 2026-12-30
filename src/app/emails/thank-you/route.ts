import { SAMPLE_INVOICE } from "@/lib/invoice";
import { orderThankYouEmail } from "@/lib/emails/order-thank-you";

/** Preview of the order thank-you email, filled with a sample order. */
export function GET(request: Request) {
  const { html } = orderThankYouEmail(SAMPLE_INVOICE, new URL("/account/orders", request.url).toString());
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" } });
}
