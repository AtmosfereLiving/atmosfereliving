"use client";

import { useState } from "react";
import { waLink } from "@/lib/site";
import { WhatsAppIcon } from "./WhatsAppLink";

/**
 * Enquiry form that opens a WhatsApp chat with everything the visitor filled in already typed.
 * Nothing is stored on the site.
 */
export function EnquiryForm({
  subject,
  companyLabel = "Company",
  topics,
  messageHint,
}: {
  /** First line of the WhatsApp message, e.g. "Trade programme enquiry". */
  subject: string;
  companyLabel?: string;
  /** Optional "what is this about" choices. */
  topics?: string[];
  messageHint?: string;
}) {
  const [f, setF] = useState({ name: "", company: "", city: "", topic: topics?.[0] ?? "", message: "" });
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF((v) => ({ ...v, [k]: e.target.value }));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const lines = [
      `${subject} — Atmosfere Living`,
      `Name: ${f.name}`,
      f.company && `${companyLabel}: ${f.company}`,
      f.city && `City: ${f.city}`,
      f.topic && `About: ${f.topic}`,
      f.message && `\n${f.message}`,
    ].filter(Boolean);
    window.open(waLink(lines.join("\n")), "_blank", "noopener");
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-[18px] border border-stone-200 bg-ivory p-6 md:p-9">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="label">Your name</span>
          <input required value={f.name} onChange={set("name")} className="field" autoComplete="name" />
        </label>
        <label className="block">
          <span className="label">{companyLabel}</span>
          <input value={f.company} onChange={set("company")} className="field" autoComplete="organization" />
        </label>
        <label className="block">
          <span className="label">City</span>
          <input value={f.city} onChange={set("city")} className="field" autoComplete="address-level2" />
        </label>
        {topics && (
          <label className="block">
            <span className="label">This is about</span>
            <select value={f.topic} onChange={set("topic")} className="field">
              {topics.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        )}
      </div>
      <label className="block">
        <span className="label">Tell us more</span>
        <textarea value={f.message} onChange={set("message")} className="field" placeholder={messageHint} />
      </label>
      <button className="btn btn-dark w-full sm:w-auto">
        <WhatsAppIcon /> Continue on WhatsApp
      </button>
      <p className="text-xs text-stone-600">Opens WhatsApp with your details filled in. We reply during working hours.</p>
    </form>
  );
}
