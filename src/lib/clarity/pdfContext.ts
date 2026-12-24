// What every printable PDF needs from the signed-in participant: their name, the print logo,
// and their approved summaries. Only approved summaries are returned, never drafts.
import { supabase } from "@/lib/supabase";
import { fetchApprovedSummaries, type ApprovedSummary } from "@/lib/clarity/meaningSummary";
import { LOGO_PATH } from "@/lib/clarity/pdfWriter";

export interface PdfContext {
  name: string;
  logo: string | null;
  summaries: ApprovedSummary[];
}

async function loadLogo(): Promise<string | null> {
  try {
    const res = await fetch(LOGO_PATH);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

// The participant's name as entered at registration. Never the email address.
async function loadName(): Promise<string> {
  try {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (!user) return "";
    const { data } = await supabase
      .from("enrolments")
      .select("full_name")
      .eq("user_id", user.id)
      .maybeSingle();
    return typeof data?.full_name === "string" ? data.full_name.trim() : "";
  } catch {
    return "";
  }
}

export async function loadPdfContext(): Promise<PdfContext> {
  const [name, logo, summaries] = await Promise.all([
    loadName(),
    loadLogo(),
    fetchApprovedSummaries().catch(() => [] as ApprovedSummary[]),
  ]);
  return { name, logo, summaries };
}
