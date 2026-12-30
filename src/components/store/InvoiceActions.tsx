"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { invoicePdf, manufacturerMessage, type InvoiceData } from "@/lib/invoice";
import { WHATSAPP, waLink } from "@/lib/site";
import { WhatsAppIcon } from "./WhatsAppLink";

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/**
 * Invoice buttons for an order: download it as a PDF and, for the store team (`manufacturer`),
 * send it to the workshop on WhatsApp. On phones the PDF is shared straight into WhatsApp;
 * on a computer the PDF downloads and the chat opens with the order typed, ready for the file to be attached.
 */
export function InvoiceActions({ invoice, manufacturer = false }: { invoice: InvoiceData; manufacturer?: boolean }) {
  const [note, setNote] = useState("");
  const name = `Atmosfere-Living-invoice-${invoice.number}.pdf`;

  async function send() {
    const blob = invoicePdf(invoice);
    const text = manufacturerMessage(invoice);
    const file = new File([blob], name, { type: "application/pdf" });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], text });
        return;
      } catch {
        return; // share sheet closed
      }
    }
    save(blob, name);
    window.open(waLink(text, WHATSAPP.manufacturer), "_blank", "noopener");
    setNote("The invoice PDF is downloaded. Attach it in the WhatsApp chat that just opened.");
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => save(invoicePdf(invoice), name)} className="btn btn-outline !min-h-11">
          <Download size={14} /> Download invoice (PDF)
        </button>
        {manufacturer && (
          <button type="button" onClick={send} className="btn btn-dark !min-h-11">
            <WhatsAppIcon /> Send to manufacturer
          </button>
        )}
      </div>
      {note && <p className="text-xs text-stone-600">{note}</p>}
    </div>
  );
}
