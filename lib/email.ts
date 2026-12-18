export type LeadPayload = {
  name: string;
  email: string;
  phone: string;
  message: string;
  company?: string;
  requestType?: string;
  /* Honeypot. Empty for people; the API drops the lead if it's filled. */
  website?: string;
};

/* Posts a lead to /api/send-email, which mails the owner and sends the visitor
   a confirmation. Throws with the server's message so the form can show it. */
export async function sendLeadEmails(payload: LeadPayload): Promise<void> {
  const response = await fetch("/api/send-email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const data: { error?: string } = await response.json().catch(() => ({}));
    throw new Error(
      data.error ?? "We couldn't send your message just now. Please try again in a few minutes.",
    );
  }
}
