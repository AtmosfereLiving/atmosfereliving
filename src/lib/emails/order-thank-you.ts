import { BUSINESS, CUSTOM_LEAD_TIME } from "../site";
import type { InvoiceData } from "../invoice";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const money = (n: number) => `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n)}`;

/**
 * The thank-you email sent after an order is placed. Returns the subject and the HTML body
 * (tables and inline styles, so it renders the same in every mail app). `orderUrl` links to the order page.
 */
export function orderThankYouEmail(d: InvoiceData, orderUrl: string) {
  const first = d.customer.name.split(" ")[0];
  const serif = "Georgia, 'Times New Roman', serif";
  const sans = "Helvetica, Arial, sans-serif";
  const rows = d.items
    .map(
      (it) => `<tr>
        <td style="padding:14px 0;border-bottom:1px solid #e2dbd0;font-family:${sans};font-size:15px;color:#2b2825">${esc(it.name)} <span style="color:#6f675d">× ${it.qty}</span>${
          it.options ? `<br><span style="font-size:12px;color:#6f675d">${esc(it.options)}</span>` : ""
        }</td>
        <td align="right" style="padding:14px 0;border-bottom:1px solid #e2dbd0;font-family:${sans};font-size:15px;color:#2b2825;white-space:nowrap">${money(it.unit * it.qty)}</td>
      </tr>`,
    )
    .join("");
  const line = (k: string, v: string, bold = false) =>
    `<tr><td style="padding:6px 0;font-family:${sans};font-size:${bold ? 16 : 14}px;color:${bold ? "#2b2825" : "#6f675d"}">${k}</td><td align="right" style="padding:6px 0;font-family:${bold ? serif : sans};font-size:${bold ? 20 : 14}px;color:#2b2825">${v}</td></tr>`;

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Thank you for your order</title></head>
<body style="margin:0;background:#efeae2">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#efeae2"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#f7f4ef;border-radius:18px">
  <tr><td align="center" style="padding:36px 40px 0;font-family:${sans};font-size:13px;letter-spacing:5px;color:#2b2825">ATMOSFERE <span style="color:#8c6a43">LIVING</span></td></tr>
  <tr><td style="padding:36px 40px 0">
    <p style="margin:0;font-family:${sans};font-size:11px;letter-spacing:4px;text-transform:uppercase;color:#8c6a43">Order #${esc(d.number)}</p>
    <h1 style="margin:14px 0 0;font-family:${serif};font-weight:400;font-size:34px;line-height:1.15;color:#2b2825">Thank you, ${esc(first)}.</h1>
    <p style="margin:16px 0 0;font-family:${sans};font-size:15px;line-height:1.65;color:#6f675d">We have received your order and our workshop will begin on it once it is confirmed. Each piece is made for you, so we will write again when it is on its way.</p>
  </td></tr>
  <tr><td style="padding:28px 40px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e2dbd0">${rows}</table></td></tr>
  <tr><td style="padding:14px 40px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    ${line("Subtotal", money(d.subtotal))}
    ${d.discount > 0 ? line("Discount", `− ${money(d.discount)}`) : ""}
    ${line("Shipping", d.shipping === 0 ? "Complimentary" : money(d.shipping))}
    ${line("Total", money(d.total), true)}
  </table></td></tr>
  <tr><td style="padding:22px 40px 0;font-family:${sans};font-size:14px;line-height:1.6;color:#6f675d">
    <strong style="color:#2b2825;font-weight:500">Delivering to</strong><br>${esc(d.customer.name)}<br>${d.customer.lines.map(esc).join("<br>")}
  </td></tr>
  <tr><td align="center" style="padding:32px 40px 0">
    <a href="${esc(orderUrl)}" style="display:inline-block;padding:15px 30px;border-radius:999px;background:#1f1d1a;color:#f7f4ef;font-family:${sans};font-size:12px;letter-spacing:3px;text-transform:uppercase;text-decoration:none">View your order &amp; invoice</a>
  </td></tr>
  <tr><td style="padding:32px 40px 36px;font-family:${sans};font-size:12px;line-height:1.7;color:#6f675d">
    Customised pieces take ${CUSTOM_LEAD_TIME}. Customer support: ${esc(BUSINESS.hours)}.<br>
    Your invoice is available as a PDF on your order page.
  </td></tr>
</table>
<p style="margin:18px 0 0;font-family:${sans};font-size:11px;color:#a89f92">© ${new Date().getFullYear()} Atmosfere. Prices in INR, inclusive of GST.</p>
</td></tr></table>
</body></html>`;

  return { subject: `Thank you for your order #${d.number} — ${BUSINESS.brand}`, html };
}
