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
    const body = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
    if (body?.ok !== true) {
      console.error("sheet copy refused", body?.error ?? "no ok in response");
      return false;
    }
    return true;
  } catch (err) {
    console.error("sheet copy request failed", err instanceof Error ? err.message : err);
    return false;
  }
}
