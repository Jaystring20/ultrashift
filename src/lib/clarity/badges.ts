// Badges a participant has earned. Badges are awarded by the database (see
// supabase/migrations/20261222213349_badges.sql); this module only reads them.

import { supabase } from "@/lib/supabase";

export interface EarnedBadge {
  key: string;
  name: string;
  awardedAt: string;
}

// Returns the signed-in user's badges, newest first. Empty when nobody is signed in.
export async function loadEarnedBadges(): Promise<EarnedBadge[]> {
  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return [];

  const { data, error } = await supabase
    .from("user_badges")
    .select("badge_key, awarded_at, badges(name)")
    .eq("user_id", user.id)
    .order("awarded_at", { ascending: false });
  if (error) throw error;

  return (data ?? []).map((row) => ({
    key: row.badge_key,
    name: (row.badges as unknown as { name: string } | null)?.name ?? row.badge_key,
    awardedAt: row.awarded_at,
  }));
}
