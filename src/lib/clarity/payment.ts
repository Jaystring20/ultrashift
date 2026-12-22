// Participant view of their own payment. RLS lets a signed-in participant read only
// their own enrolment row.

import { supabase } from "@/lib/supabase";

export interface MyPayment {
  payment_status: "pending" | "confirmed";
  confirmed_at: string | null;
  base_price_ngn: number | null;
  discount_ngn: number;
  amount_due_ngn: number | null;
}

export async function loadMyPayment(): Promise<MyPayment | null> {
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return null;

  const { data, error } = await supabase
    .from("enrolments")
    .select("payment_status, confirmed_at, base_price_ngn, discount_ngn, amount_due_ngn")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return (data as MyPayment | null) ?? null;
}
