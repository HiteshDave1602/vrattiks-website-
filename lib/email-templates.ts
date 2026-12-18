/* HTML for the two lead emails sent by app/api/send-email/route.ts.
   Email clients ignore stylesheets and CSS variables, so the brand tokens from
   app/globals.css (@theme) are mirrored here as literals and inlined. Keep
   them in sync if the palette changes. */
const COLOR = {
  brand: "#6942f1", // --color-brand-secondary
  brandSoft: "#b79af3", // --color-brand-primary
  ink: "#16161d", // --color-n-900
  body: "#565070", // --color-n-600
  muted: "#766e93", // --color-n-500
  border: "#ddd7f1", // --color-n-200
  tint: "#f5f3fc", // --color-n-50
  white: "#ffffff", // --color-n-0
};

const FONT = "'IBM Plex Sans', Arial, Helvetica, sans-serif";

export type Lead = {
  name: string;
  email: string;
  phone: string;
  message: string;
  company: string;
  requestType: string;
};

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* Escapes first, then keeps the visitor's line breaks. */
function multiline(value: string) {
  return escapeHtml(value).replace(/\r?\n/g, "<br>");
}

function layout(heading: string, body: string) {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:${COLOR.tint};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLOR.tint};padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${COLOR.white};border:1px solid ${COLOR.border};border-radius:12px;overflow:hidden;font-family:${FONT};">
        <tr><td style="background:${COLOR.brand};border-bottom:4px solid ${COLOR.brandSoft};padding:24px 32px;">
          <span style="font-size:22px;font-weight:700;letter-spacing:-0.01em;color:${COLOR.white};">Vrattiks</span>
        </td></tr>
        <tr><td style="padding:32px;">
          <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;font-weight:700;color:${COLOR.ink};">${heading}</h1>
          ${body}
        </td></tr>
        <tr><td style="padding:20px 32px;border-top:1px solid ${COLOR.border};font-size:12px;line-height:1.5;color:${COLOR.muted};">
          Built by Vrattiks
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function row(label: string, valueHtml: string) {
  return `<tr>
    <td style="padding:10px 0;border-bottom:1px solid ${COLOR.border};width:140px;vertical-align:top;font-size:12px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:${COLOR.muted};">${label}</td>
    <td style="padding:10px 0;border-bottom:1px solid ${COLOR.border};vertical-align:top;font-size:15px;line-height:1.5;color:${COLOR.ink};">${valueHtml}</td>
  </tr>`;
}

export function ownerEmailHtml(lead: Lead) {
  const email = escapeHtml(lead.email);
  const phone = escapeHtml(lead.phone);
  const tel = lead.phone.replace(/[^0-9+]/g, "");

  const details = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 24px;border-collapse:collapse;">
    ${row("Request", escapeHtml(lead.requestType))}
    ${row("Name", escapeHtml(lead.name))}
    ${row("Email", `<a href="mailto:${email}" style="color:${COLOR.brand};text-decoration:none;">${email}</a>`)}
    ${row("Phone", `<a href="tel:${tel}" style="color:${COLOR.brand};text-decoration:none;">${phone}</a>`)}
    ${lead.company ? row("Business", escapeHtml(lead.company)) : ""}
  </table>
  <p style="margin:0 0 8px;font-size:12px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:${COLOR.muted};">Message</p>
  <div style="padding:16px;background:${COLOR.tint};border-left:3px solid ${COLOR.brand};border-radius:4px;font-size:15px;line-height:1.6;color:${COLOR.ink};">${multiline(lead.message)}</div>
  <p style="margin:24px 0 0;font-size:14px;line-height:1.6;color:${COLOR.body};">Reply to this email to answer ${escapeHtml(lead.name)} directly.</p>`;

  return layout("New inquiry from the website", details);
}

export function ownerEmailText(lead: Lead) {
  return [
    `Request: ${lead.requestType}`,
    `Name: ${lead.name}`,
    `Email: ${lead.email}`,
    `Phone: ${lead.phone}`,
    lead.company ? `Business: ${lead.company}` : null,
    "",
    lead.message,
    "",
    "Built by Vrattiks",
  ]
    .filter((line) => line !== null)
    .join("\n");
}

export function leadEmailHtml(lead: Lead) {
  const body = `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${COLOR.body};">Hi ${escapeHtml(lead.name)},</p>
  <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${COLOR.body};">Thanks for getting in touch. We have your message and someone from our team will get back to you soon.</p>
  <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:${COLOR.body};">If you think of anything else, just reply to this email.</p>
  <p style="margin:0 0 8px;font-size:12px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:${COLOR.muted};">What you sent us</p>
  <div style="padding:16px;background:${COLOR.tint};border-left:3px solid ${COLOR.brand};border-radius:4px;font-size:15px;line-height:1.6;color:${COLOR.ink};">${multiline(lead.message)}</div>
  <p style="margin:24px 0 0;font-size:15px;line-height:1.6;color:${COLOR.body};">The Vrattiks team</p>`;

  return layout("Thank you for reaching out", body);
}

export function leadEmailText(lead: Lead) {
  return [
    `Hi ${lead.name},`,
    "",
    "Thanks for getting in touch. We have your message and someone from our team will get back to you soon.",
    "If you think of anything else, just reply to this email.",
    "",
    "What you sent us:",
    lead.message,
    "",
    "The Vrattiks team",
    "",
    "Built by Vrattiks",
  ].join("\n");
}
