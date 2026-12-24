// Sends a transactional email through Resend.
//
// Environment:
//   RESEND_API_KEY     API key from the Resend dashboard.
//   RECEIPT_FROM_EMAIL verified sender, e.g. "Clarity Lab <lab@yourdomain.com>".
//
// If either is missing, nothing is sent and the function returns false. The caller
// still succeeds, so an upload is never lost because email is not set up yet.

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  const key = Deno.env.get("RESEND_API_KEY");
  const from = Deno.env.get("RECEIPT_FROM_EMAIL");
  if (!key || !from) {
    console.error("email not configured: set RESEND_API_KEY and RECEIPT_FROM_EMAIL");
    return false;
  }

  // A network error must not reject: the caller has already saved the upload.
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, html }),
    });
    if (!res.ok) {
      console.error("email failed", res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error("email request failed", err instanceof Error ? err.message : err);
    return false;
  }
}
