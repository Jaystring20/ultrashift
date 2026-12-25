// Copies one registration to the Google Sheet through the Apps Script Web App
// (supabase/apps-script/Code.gs). Supabase is the main record; this is a copy.
//
// Returns true only when the script answers ok: true in its body. An HTTP 200 alone is not
// enough, because the script reports errors as normal responses.

// The live Apps Script deployment. Keep this URL the same when the script is updated.
export const SHEET_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbyWEMrhZb4Ik3_wie0WUzbINDPfCfKNzOziwRl54LY1aR7pNP7kp6ET6gffOuhQnCc/exec";

export interface SheetPayload {
  enrolmentId: string;
  program: string;
  fullName: string;
  email: string;
  phone?: string;
  city?: string;
  occupation?: string;
  whyJoin?: string;
  focusAreas?: string[];
  otherFocus?: string;
  expectations?: string;
  source: string;
}

export async function sendToSheet(payload: SheetPayload): Promise<boolean> {
  try {
    const res = await fetch(SHEET_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      console.error("sheet copy failed, HTTP", res.status);
      return false;
    }
    // Read as text first: a sign-in or permission page is HTML, and the reason is in its start.
    const text = await res.text();
    let body: { ok?: boolean; error?: string } | null = null;
    try {
      body = JSON.parse(text) as { ok?: boolean; error?: string };
    } catch {
      body = null;
    }
    if (body?.ok !== true) {
      console.error(
        "sheet copy refused",
        body?.error ?? `no ok in response (HTTP ${res.status}, ${res.headers.get("content-type") ?? "no content-type"}): ${text.slice(0, 200)}`,
      );
      return false;
    }
    return true;
  } catch (err) {
    console.error("sheet copy request failed", err instanceof Error ? err.message : err);
    return false;
  }
}
