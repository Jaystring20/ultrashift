import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { friendlyError } from "@/lib/clarity/admin";
import { supabase } from "@/lib/supabase";

interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service: string | null;
  message: string;
  status: "new" | "handled";
  created_at: string;
}

// Enquiries from the website's Contact page, including discovery-call requests.
export default function EnquiriesCard() {
  const { toast } = useToast();
  const [rows, setRows] = useState<Enquiry[]>([]);
  const [filter, setFilter] = useState<"new" | "all">("new");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const { data, error } = await supabase
      .from("contact_enquiries")
      .select("id, name, email, phone, company, service, message, status, created_at")
      .order("created_at", { ascending: false });
    if (error) throw error;
    setRows((data ?? []) as Enquiry[]);
  };

  useEffect(() => {
    load()
      .catch((e) => toast({ title: "Could not load enquiries", description: friendlyError(e), variant: "destructive" }))
      .finally(() => setLoading(false));
    // Load once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const markHandled = async (id: string, handled: boolean) => {
    const { data: userData } = await supabase.auth.getUser();
    const { error } = await supabase
      .from("contact_enquiries")
      .update({
        status: handled ? "handled" : "new",
        handled_at: handled ? new Date().toISOString() : null,
        handled_by: handled ? userData.user?.id ?? null : null,
      })
      .eq("id", id);
    if (error) {
      toast({ title: "Not updated", description: friendlyError(error), variant: "destructive" });
      return;
    }
    await load();
  };

  const shown = filter === "new" ? rows.filter((r) => r.status === "new") : rows;

  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl mb-1">Enquiries and discovery calls</h2>
            <p className="text-sm text-muted-foreground">
              Messages from the Contact page. New ones also arrive by email.
            </p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant={filter === "new" ? "default" : "outline"} onClick={() => setFilter("new")}>
              New ({rows.filter((r) => r.status === "new").length})
            </Button>
            <Button size="sm" variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>
              All ({rows.length})
            </Button>
          </div>
        </div>

        {loading && <p className="text-muted-foreground">Loading…</p>}
        {!loading && shown.length === 0 && (
          <p className="text-muted-foreground">No enquiries here yet.</p>
        )}

        <div className="divide-y">
          {shown.map((r) => (
            <div key={r.id} className="py-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">{r.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {r.email}
                    {r.phone ? ` · ${r.phone}` : ""}
                    {r.company ? ` · ${r.company}` : ""}
                    {r.service ? ` · ${r.service}` : ""}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(r.created_at).toLocaleString("en-NG")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={r.status === "new" ? "default" : "secondary"}>
                    {r.status === "new" ? "New" : "Handled"}
                  </Badge>
                  <Button size="sm" variant="outline" asChild>
                    <a href={`mailto:${r.email}?subject=${encodeURIComponent("Your enquiry with Ultrashift")}`}>
                      Reply by email
                    </a>
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => markHandled(r.id, r.status === "new")}>
                    {r.status === "new" ? "Mark handled" : "Mark as new"}
                  </Button>
                </div>
              </div>
              <p className="whitespace-pre-wrap text-sm">{r.message}</p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
