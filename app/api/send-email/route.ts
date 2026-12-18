import { Resend } from "resend";
import {
  leadEmailHtml,
  leadEmailText,
  ownerEmailHtml,
  ownerEmailText,
  type Lead,
} from "@/lib/email-templates";

/* Only POST is exported, so Next answers every other method with 405. */
export const runtime = "nodejs";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SEND_FAILED = "We couldn't send your message just now. Please try again in a few minutes.";
const REQUIRED_ENV = ["RESEND_API_KEY", "RESEND_FROM_EMAIL", "OWNER_EMAIL"] as const;

function field(body: Record<string, unknown>, key: string) {
  const value = body[key];
  return typeof value === "string" ? value.trim() : "";
}

/* RESEND_FROM_EMAIL may be a bare address or "Name <address>". A bare address
   gets the "Vrattiks" display name. */
function sender(from: string) {
  return from.includes("<") ? from : `Vrattiks <${from}>`;
}

type SendResult = { ok: true } | { ok: false; reason: unknown };

/* Resend reports API errors in `error` and throws only on network failures.
   Both come back as a reason to log; the API key never appears in either. */
async function send(
  resend: Resend,
  options: Parameters<Resend["emails"]["send"]>[0],
): Promise<SendResult> {
  try {
    const { error } = await resend.emails.send(options);
    if (error) {
      return {
        ok: false,
        reason: { name: error.name, statusCode: error.statusCode, message: error.message },
      };
    }
    return { ok: true };
  } catch (error) {
    return { ok: false, reason: error };
  }
}

export async function POST(request: Request) {
  const missing = REQUIRED_ENV.filter((name) => !process.env[name]?.trim());
  if (missing.length > 0) {
    console.error(`[send-email] Missing environment variables: ${missing.join(", ")}`);
    return Response.json({ error: SEND_FAILED }, { status: 500 });
  }
  const resend = new Resend(process.env.RESEND_API_KEY!.trim());
  const from = sender(process.env.RESEND_FROM_EMAIL!.trim());
  const owner = process.env.OWNER_EMAIL!.trim();

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    body = parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  /* Honeypot: bots that fill the hidden field get a normal response and
     nothing is sent. */
  if (field(body, "website")) return Response.json({ ok: true });

  const lead: Lead = {
    name: field(body, "name"),
    email: field(body, "email"),
    phone: field(body, "phone"),
    message: field(body, "message"),
    company: field(body, "company"),
    requestType: field(body, "requestType") || "Website Inquiry",
  };

  if (!lead.name || !lead.email || !lead.phone || !lead.message) {
    return Response.json(
      { error: "Please fill in your name, email, phone number and message." },
      { status: 400 },
    );
  }
  if (!EMAIL_PATTERN.test(lead.email)) {
    return Response.json(
      { error: "Please enter a valid email address, like name@company.com." },
      { status: 400 },
    );
  }

  const ownerResult = await send(resend, {
    from,
    to: owner,
    replyTo: lead.email,
    subject: `New ${lead.requestType} from ${lead.name}`,
    html: ownerEmailHtml(lead),
    text: ownerEmailText(lead),
  });
  if (!ownerResult.ok) {
    console.error("[send-email] Owner notification failed:", ownerResult.reason);
    return Response.json({ error: SEND_FAILED }, { status: 500 });
  }

  /* The inquiry has reached the owner at this point. A failed confirmation
     (for example, the sending domain is not verified in Resend yet) is logged
     but not reported to the visitor: an error would prompt them to resend, and
     the owner would get the same lead twice. */
  const leadResult = await send(resend, {
    from,
    to: lead.email,
    replyTo: owner,
    subject: "Thank you for reaching out to Vrattiks",
    html: leadEmailHtml(lead),
    text: leadEmailText(lead),
  });
  if (!leadResult.ok) {
    console.error("[send-email] Confirmation to lead failed:", leadResult.reason);
  }

  return Response.json({ ok: true });
}
