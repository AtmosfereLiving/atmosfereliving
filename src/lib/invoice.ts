import { BUSINESS } from "./site";
import type { Order } from "./types";
import { optionsText } from "./utils";

/** Everything an invoice shows. Built from an order; also used by the thank-you email. */
export type InvoiceData = {
  number: string;
  date: string; // ISO
  customer: { name: string; lines: string[]; city: string };
  items: { name: string; options: string; qty: number; unit: number }[];
  subtotal: number;
  discount: number;
  discountLabel?: string | null;
  shipping: number;
  total: number;
  payment: string;
};

const PAY: Record<string, string> = { cod: "Cash / UPI on delivery", bank_transfer: "Bank transfer", online: "Online" };

export function invoiceFromOrder(o: Order): InvoiceData {
  const a = o.shipping_address;
  return {
    number: o.order_number,
    date: o.created_at,
    customer: {
      name: a.full_name,
      lines: [[a.line1, a.line2].filter(Boolean).join(", "), `${a.city}, ${a.state} ${a.postal_code}`, a.phone].filter(Boolean),
      city: `${a.city}, ${a.state} ${a.postal_code}`,
    },
    items: (o.order_items ?? []).map((it) => ({ name: it.product_name, options: optionsText(it.options), qty: it.quantity, unit: Number(it.unit_price) })),
    subtotal: Number(o.subtotal),
    discount: Number(o.discount_amount),
    discountLabel: o.discount_code,
    shipping: Number(o.shipping_fee),
    total: Number(o.total),
    payment: PAY[o.payment_method] ?? o.payment_method,
  };
}

/** The order as a WhatsApp message for the workshop: what to make and where it goes (no prices, no phone number). */
export function manufacturerMessage(d: InvoiceData) {
  return [
    `New order #${d.number} — ${BUSINESS.brand}`,
    "",
    ...d.items.map((it, i) => `${i + 1}. ${it.name} × ${it.qty}${it.options ? `\n   ${it.options}` : ""}`),
    "",
    `Deliver to: ${d.customer.city}`,
    "Invoice attached.",
  ].join("\n");
}

/* ---------- PDF ---------- */

// Helvetica advance widths for characters 32–126 (per 1000 units), used to right-align and wrap text.
const W = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556,
  1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556,
  333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
];
const SPECIAL: Record<string, number> = { "–": 0x96, "—": 0x97, "’": 0x92, "‘": 0x91, "“": 0x93, "”": 0x94, "•": 0x95, "…": 0x85 };
/** Text as the single-byte characters the built-in PDF fonts understand. */
const latin = (s: string) =>
  [...s.replace(/₹\s?/g, "Rs. ")]
    .map((c) => {
      const n = c.charCodeAt(0);
      return n < 256 ? c : SPECIAL[c] ? String.fromCharCode(SPECIAL[c]) : "?";
    })
    .join("");
const widthOf = (s: string, size: number) => ([...latin(s)].reduce((w, c) => w + (W[c.charCodeAt(0) - 32] ?? 556), 0) * size) / 1000;
const money = (n: number) => `Rs. ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n)}`;

function wrap(s: string, size: number, max: number) {
  const out: string[] = [];
  let line = "";
  for (const word of s.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && widthOf(next, size) > max) {
      out.push(line);
      line = word;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

/** The invoice as a PDF file (A4), built here in the browser with no external service. */
export function invoicePdf(d: InvoiceData): Blob {
  const PW = 595;
  const PH = 842;
  const L = 56; // left margin
  const R = PW - 56; // right edge
  const pages: string[] = [];
  let ops = "";
  let y = 0;

  type Font = "F1" | "F2";
  const text = (s: string, x: number, yy: number, size = 10, font: Font = "F1", grey = 0.17, spacing = 0) => {
    const esc = latin(s).replace(/([\\()])/g, "\\$1");
    ops += `BT /${font} ${size} Tf ${grey} g ${spacing} Tc 1 0 0 1 ${x.toFixed(2)} ${yy.toFixed(2)} Tm (${esc}) Tj ET\n`;
  };
  const right = (s: string, x: number, yy: number, size = 10, font: Font = "F1", grey = 0.17) => text(s, x - widthOf(s, size) * (font === "F2" ? 1.04 : 1), yy, size, font, grey);
  const rule = (yy: number, grey = 0.82, x1 = L, x2 = R) => (ops += `${grey} G 0.6 w ${x1} ${yy.toFixed(2)} m ${x2} ${yy.toFixed(2)} l S\n`);
  const cols = { qty: 360, unit: 450, amount: R };

  const tableHead = () => {
    text("ITEM", L, y, 7.5, "F2", 0.45, 1.2);
    right("QTY", cols.qty, y, 7.5, "F2", 0.45);
    right("PRICE", cols.unit, y, 7.5, "F2", 0.45);
    right("AMOUNT", cols.amount, y, 7.5, "F2", 0.45);
    y -= 8;
    rule(y);
    y -= 18;
  };
  const newPage = (first: boolean) => {
    if (!first) pages.push(ops);
    ops = "";
    y = PH - 64;
    text(BUSINESS.brand.toUpperCase(), L, y, 15, "F2", 0.12, 2.4);
    right("INVOICE", R, y, 11, "F2", 0.45);
    y -= 14;
    rule(y, 0.17);
    y -= 26;
  };

  newPage(true);

  // Seller, invoice number and date
  const seller = [BUSINESS.legalName, BUSINESS.address, BUSINESS.gstin && `GSTIN: ${BUSINESS.gstin}`, BUSINESS.email, BUSINESS.phone].filter(Boolean) as string[];
  let sy = y;
  seller.flatMap((s) => wrap(s, 9, 250)).forEach((s) => {
    text(s, L, sy, 9, "F1", 0.4);
    sy -= 13;
  });
  right(`Invoice no.  ${d.number}`, R, y, 10, "F2");
  right(`Date  ${new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" }).format(new Date(d.date))}`, R, y - 15, 10);
  right(`Payment  ${d.payment}`, R, y - 30, 10);
  y = Math.min(sy, y - 45) - 16;

  // Customer
  text("BILLED AND SHIPPED TO", L, y, 7.5, "F2", 0.45, 1.2);
  y -= 16;
  text(d.customer.name, L, y, 11, "F2");
  y -= 15;
  d.customer.lines.flatMap((s) => wrap(s, 10, 300)).forEach((s) => {
    text(s, L, y, 10, "F1", 0.35);
    y -= 14;
  });
  y -= 22;

  // Items
  tableHead();
  for (const it of d.items) {
    const name = wrap(it.name, 10.5, cols.qty - 40 - L);
    const opts = it.options ? wrap(it.options, 8.5, cols.qty - 40 - L) : [];
    const height = name.length * 14 + opts.length * 12 + 12;
    if (y - height < 150) {
      newPage(false);
      tableHead();
    }
    right(String(it.qty), cols.qty, y);
    right(money(it.unit), cols.unit, y);
    right(money(it.unit * it.qty), cols.amount, y);
    name.forEach((s) => {
      text(s, L, y, 10.5);
      y -= 14;
    });
    opts.forEach((s) => {
      text(s, L, y + 1, 8.5, "F1", 0.45);
      y -= 12;
    });
    y -= 4;
    rule(y + 6, 0.9);
    y -= 8;
  }

  // Totals
  y -= 6;
  const total = (k: string, v: string, bold = false) => {
    right(k, cols.unit, y, bold ? 11 : 10, bold ? "F2" : "F1", bold ? 0.17 : 0.4);
    right(v, cols.amount, y, bold ? 12 : 10, bold ? "F2" : "F1");
    y -= bold ? 20 : 16;
  };
  total("Subtotal", money(d.subtotal));
  if (d.discount > 0) total(`Discount${d.discountLabel ? ` (${d.discountLabel})` : ""}`, `- ${money(d.discount)}`);
  total("Shipping", d.shipping === 0 ? "Complimentary" : money(d.shipping));
  rule(y + 8, 0.17, cols.qty - 20, R);
  y -= 8;
  total("Total", money(d.total), true);

  // Footer
  rule(92);
  text("Prices are in Indian rupees and include GST.", L, 76, 8.5, "F1", 0.45);
  text(`Customer support: ${BUSINESS.hours}`, L, 63, 8.5, "F1", 0.45);
  right("Thank you for choosing Atmosfere Living.", R, 76, 8.5, "F1", 0.45);
  pages.push(ops);

  // Assemble the file
  const objs: string[] = [];
  const add = (body: string) => objs.push(body) && objs.length;
  const f1 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  const f2 = add("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  const pagesId = objs.length + 1 + pages.length * 2;
  const kids: number[] = [];
  for (const p of pages) {
    const c = add(`<< /Length ${p.length} >>\nstream\n${p}endstream`);
    kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${c} 0 R >>`));
  }
  add(`<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(" ")}] /Count ${kids.length} >>`);
  const catalog = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);

  let out = "%PDF-1.4\n";
  const offsets = objs.map((body, i) => {
    const at = out.length;
    out += `${i + 1} 0 obj\n${body}\nendobj\n`;
    return at;
  });
  const xref = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`;
  out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new Blob([Uint8Array.from(out, (c) => c.charCodeAt(0))], { type: "application/pdf" });
}

/** A made-up order used on the sample invoice page and the email preview. */
export const SAMPLE_INVOICE: InvoiceData = {
  number: "AL-SAMPLE",
  date: "2026-12-30T10:00:00.000Z",
  customer: { name: "Sample Customer", lines: ["12 Example Residency, Sample Road", "Jaipur, Rajasthan 302001"], city: "Jaipur, Rajasthan 302001" },
  items: [
    { name: "Cane Chaise Lounge", options: "Wood: Acacia · Polish: Walnut · Finish: Matte", qty: 1, unit: 4900 },
    { name: "Cane Armchair", options: "Wood: Acacia · Polish: Natural · Finish: Matte · Fabric: Suede", qty: 2, unit: 4800 },
  ],
  subtotal: 14500,
  discount: 0,
  shipping: 0,
  total: 14500,
  payment: "Cash / UPI on delivery",
};
