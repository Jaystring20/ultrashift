import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { friendlyError, isSuperAdmin } from "@/lib/clarity/admin";
import { supabase } from "@/lib/supabase";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
});
type Values = z.infer<typeof schema>;

// Super admin only. Permanently deletes a participant's account and their data.
// The email must be typed exactly, and the server checks it again.
export default function DeleteAccountCard() {
  const { toast } = useToast();
  const [allowed, setAllowed] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  useEffect(() => {
    isSuperAdmin().then(setAllowed).catch(() => setAllowed(false));
  }, []);

  if (!allowed) return null;

  const onDelete = async (values: Values) => {
    const email = values.email.trim().toLowerCase();
    if (!window.confirm(`Permanently delete ${email} and all their data? This cannot be undone.`)) return;

    // Find the account through its enrolment (admins can read enrolments).
    const { data, error } = await supabase
      .from("enrolments")
      .select("user_id")
      .eq("email", email)
      .not("user_id", "is", null)
      .limit(1)
      .maybeSingle();
    if (error || !data?.user_id) {
      toast({
        title: "No participant account found",
        description: "Check the email. Only accounts that were confirmed can be deleted here.",
        variant: "destructive",
      });
      return;
    }

    const { error: delError } = await supabase.rpc("admin_delete_participant", {
      p_user: data.user_id,
      p_confirm_email: email,
    });
    if (delError) {
      toast({ title: "Not deleted", description: friendlyError(delError), variant: "destructive" });
      return;
    }
    form.reset({ email: "" });
    toast({ title: "Account deleted", description: email });
  };

  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        <div>
          <h2 className="text-xl mb-1">Delete a participant account</h2>
          <p className="text-sm text-muted-foreground">
            Removes the sign-in and cohort access. Entries and progress are archived for records, and the
            enrolment and receipts are kept. Admin accounts must be removed from the admin team first.
          </p>
        </div>
        <form onSubmit={form.handleSubmit(onDelete)} className="grid gap-4 sm:grid-cols-3" noValidate>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="delete-email">Type the account's email</Label>
            <Input id="delete-email" type="email" {...form.register("email")} />
            {form.formState.errors.email && (
              <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
            )}
          </div>
          <div className="flex items-end">
            <Button type="submit" variant="destructive" disabled={form.formState.isSubmitting}>
              Delete permanently
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
