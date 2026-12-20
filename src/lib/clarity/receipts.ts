// Payment receipts for Clarity Lab. Bank transfer is the only payment method for now.
//
// The participant uploads through their private link (token in the URL). That call
// reaches the submit-receipt Edge Function, which checks the token and stores the file
// in a private bucket. The admin gets a short-lived link through receipt-link.
// Nothing here gives a client direct access to storage.

import { supabase } from "@/lib/supabase";

export const RECEIPT_MAX_BYTES = 5 * 1024 * 1024;
export const RECEIPT_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"] as const;

// Pulls the server's error message out of a failed function call, when there is one.
async function functionError(error: unknown, fallback: string): Promise<Error> {
  let message = fallback;
  const response = (error as { context?: Response }).context;
  if (response) {
    try {
      const body = (await response.json()) as { error?: string };
      if (body.error) message = body.error;
    } catch {
      // Keep the fallback when the body is not JSON.
    }
  }
  return new Error(message);
}

export async function submitReceipt(token: string, file: File): Promise<void> {
  const form = new FormData();
  form.append("token", token);
  form.append("file", file, file.name);
  const { error } = await supabase.functions.invoke("submit-receipt", { body: form });
  if (error) throw await functionError(error, "Could not save the receipt. Try again.");
}

export async function getReceiptLink(enrolmentId: string): Promise<string> {
  const { data, error } = await supabase.functions.invoke<{ url: string }>("receipt-link", {
    body: { enrolmentId },
  });
  if (error) throw await functionError(error, "Could not open the receipt. Try again.");
  if (!data?.url) throw new Error("Could not open the receipt. Try again.");
  return data.url;
}
