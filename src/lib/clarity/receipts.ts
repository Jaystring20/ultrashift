// Transfer receipts. The participant uploads through a private link (the token in the
// URL is the only credential). The admin opens receipts through a short-lived link.

import { supabase, SUPABASE_URL } from "@/lib/supabase";

export const RECEIPT_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
export const RECEIPT_MAX_BYTES = 5 * 1024 * 1024;

export function receiptLinkFor(token: string): string {
  return `${window.location.origin}/clarity-lab/receipt?token=${encodeURIComponent(token)}`;
}

export async function uploadReceipt(token: string, file: File): Promise<void> {
  const form = new FormData();
  form.append("token", token);
  form.append("file", file);

  const res = await fetch(`${SUPABASE_URL}/functions/v1/submit-receipt`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    let message = "Could not save the receipt. Try again.";
    try {
      const body = (await res.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // Keep the generic message when the body is not JSON.
    }
    throw new Error(message);
  }
}

export async function openReceipt(enrolmentId: string): Promise<void> {
  const { data, error } = await supabase.functions.invoke<{ url: string }>("receipt-link", {
    body: { enrolmentId },
  });
  if (error || !data?.url) {
    throw new Error("Could not open the receipt. Try again.");
  }
  window.open(data.url, "_blank", "noopener");
}
