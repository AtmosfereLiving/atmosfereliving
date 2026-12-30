import type { Metadata } from "next";
import { InvoiceActions } from "@/components/store/InvoiceActions";
import { InvoicePreview } from "@/components/store/InvoicePreview";
import { SAMPLE_INVOICE } from "@/lib/invoice";

export const metadata: Metadata = { title: "Sample invoice", robots: { index: false } };

/** A sample order, to show how the invoice PDF and the WhatsApp hand-off to the workshop work. */
export default function SampleInvoice() {
  return (
    <div className="container-lux grid gap-10 py-12 md:py-20 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-5">
        <p className="eyebrow">Invoice</p>
        <h1 className="display mt-4 text-[clamp(2.2rem,4vw,3.5rem)]">Every order comes with a PDF invoice.</h1>
        <p className="mt-5 max-w-md font-light leading-relaxed text-stone-600">
          Customers download the invoice from their order page. The store team can send the same invoice to the workshop on WhatsApp, with the pieces and
          finishes to be made. This page uses a sample order.
        </p>
        <div className="mt-8">
          <InvoiceActions invoice={SAMPLE_INVOICE} manufacturer />
        </div>
      </div>
      <div className="lg:col-span-7">
        <InvoicePreview invoice={SAMPLE_INVOICE} />
      </div>
    </div>
  );
}
