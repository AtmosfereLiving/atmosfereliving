/**
 * Business details used on the policy and contact pages.
 * Blank values are simply left out of the pages — fill them in when available.
 */
export const BUSINESS = {
  brand: "Atmosfere Living",
  legalName: "", // registered business name
  email: "", // customer support email
  phone: "", // customer support phone
  address: "", // registered address
  gstin: "",
  hours: "Monday to Saturday, 10 am – 6 pm IST",
  jurisdiction: "India",
};

/** The Contact page and "contact us" lines only appear once an email or phone is filled in. */
export const HAS_CONTACT = !!(BUSINESS.email || BUSINESS.phone);

/** Date shown as "Last updated" on the policy pages. */
export const POLICIES_UPDATED = "2026-12-30";

/**
 * WhatsApp numbers, digits only with the country code (e.g. "919876543210").
 * While blank, WhatsApp buttons still open WhatsApp with the message ready and let the sender pick the chat.
 */
export const WHATSAPP = {
  sales: "", // customisation, trade and bulk enquiries
  manufacturer: "", // workshop that receives each order's invoice
};

/** Lead time quoted for customised pieces. */
export const CUSTOM_LEAD_TIME = "30–45 days";

export const SPACES_URL = "https://www.atmosfere.in";

/** A WhatsApp chat link with the message already typed. */
export const waLink = (text: string, number: string = WHATSAPP.sales) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
