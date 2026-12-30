"use client";

import { useEffect, useState } from "react";
import { invoicePdf, type InvoiceData } from "@/lib/invoice";

/** Shows the invoice PDF inline. */
export function InvoicePreview({ invoice }: { invoice: InvoiceData }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const u = URL.createObjectURL(invoicePdf(invoice));
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [invoice]);
  return (
    <div className="aspect-[595/842] overflow-hidden rounded-[14px] border border-stone-200 bg-white">
      {url && <iframe title="Invoice preview" src={`${url}#toolbar=0&navpanes=0&view=FitH`} className="h-full w-full" />}
    </div>
  );
}
