import { COMPANY_DETAILS } from '../data/siteData';

export interface Inquiry { name: string; company: string; email: string; areas: string[]; challenge: string }

export const inquiryText = (d: Inquiry) =>
  `Name: ${d.name}\nCompany: ${d.company}\nEmail: ${d.email}\nPrimary Area: ${d.areas[0] ?? ''}${d.areas.length > 1 ? `\nOther Areas: ${d.areas.slice(1).join(', ')}` : ''}\n\nChallenge:\n${d.challenge}`;

const subjectFor = (d: Inquiry) => `Initial Discussion Request: ${d.areas[0] ?? 'General'}`;

// The site is static, so FormSubmit (formsubmit.co) receives the request and emails it to InnoTech.
// It must be activated ONCE: the first submission from the live site sends an activation link to the inbox below.
// Set VITE_FORM_ENDPOINT at build time to use the private FormSubmit alias or another JSON form endpoint.
const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT || `https://formsubmit.co/ajax/${COMPANY_DETAILS.email}`;

/** Sends the request. Throws unless the service confirms it, so the visitor is never told a lost request was sent. */
export async function sendInquiry(d: Inquiry, honeypot = '') {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      name: d.name.trim(), company: d.company.trim(), email: d.email.trim(),
      'primary area': d.areas[0] ?? '', 'other areas': d.areas.slice(1).join(', ') || 'None', challenge: d.challenge.trim(),
      _subject: subjectFor(d), _template: 'table', _honey: honeypot,
    }),
    signal: AbortSignal.timeout(20000),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || String(data?.success) !== 'true') throw new Error(data?.message || `Form service returned ${res.status}`);
}

/** Fallback: opens the visitor's own email app with the request filled in. */
export function openInquiryEmail(d: Inquiry) {
  window.location.href = `mailto:${COMPANY_DETAILS.email}?subject=${encodeURIComponent(subjectFor(d))}&body=${encodeURIComponent(inquiryText(d))}`;
}
