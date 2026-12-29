import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  addAdminByEmail,
  friendlyError,
  isSuperAdmin,
  listAdmins,
  setAdminRole,
  type AdminMember,
} from "@/lib/clarity/admin";
import { supabase } from "@/lib/supabase";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  role: z.enum(["admin", "super_admin"]),
});
type Values = z.infer<typeof schema>;

// Who is on the admin team. The super admin can add, change and remove admins.
export default function AdminsCard() {
  const { toast } = useToast();
  const [members, setMembers] = useState<AdminMember[]>([]);
  const [superAdmin, setSuperAdmin] = useState(false);
  const [me, setMe] = useState<string | null>(null);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", role: "admin" },
  });

  const load = async () => {
    const [list, isSuper, { data }] = await Promise.all([
      listAdmins(),
      isSuperAdmin(),
      supabase.auth.getUser(),
    ]);
    setMembers(list);
    setSuperAdmin(isSuper);
    setMe(data.user?.id ?? null);
  };

  useEffect(() => {
    load().catch((e) =>
      toast({ title: "Could not load admins", description: friendlyError(e), variant: "destructive" }),
    );
    // Load once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onAdd = async (values: Values) => {
    try {
      await addAdminByEmail(values.email, values.role);
      form.reset({ email: "", role: values.role });
      await load();
      toast({ title: "Admin saved" });
    } catch (e) {
      toast({ title: "Not saved", description: friendlyError(e), variant: "destructive" });
    }
  };

  const change = async (m: AdminMember, role: "super_admin" | "admin" | "remove") => {
    try {
      await setAdminRole(m.user_id, role);
      await load();
      toast({ title: role === "remove" ? "Admin removed" : "Role changed" });
    } catch (e) {
      toast({ title: "Not changed", description: friendlyError(e), variant: "destructive" });
    }
  };

  return (
    <Card>
      <CardContent className="p-6 space-y-4">
        <div>
          <h2 className="text-xl mb-1">Admin team</h2>
          <p className="text-sm text-muted-foreground">
            Super admins can add, change and remove admins. Admins manage participants, payments and prices.
          </p>
        </div>

        <div className="divide-y">
          {members.map((m) => (
            <div key={m.user_id} className="py-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-semibold">
                  {m.email}
                  {m.user_id === me && <span className="ml-2 text-xs text-muted-foreground">(you)</span>}
                </p>
                <Badge variant={m.role === "super_admin" ? "default" : "secondary"}>
                  {m.role === "super_admin" ? "Super admin" : "Admin"}
                </Badge>
              </div>
              {superAdmin && m.user_id !== me && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => change(m, m.role === "super_admin" ? "admin" : "super_admin")}
                  >
                    {m.role === "super_admin" ? "Make admin" : "Make super admin"}
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => change(m, "remove")}>
                    Remove
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>

        {superAdmin && (
          <form onSubmit={form.handleSubmit(onAdd)} className="grid gap-4 sm:grid-cols-3 border-t pt-4" noValidate>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="admin-email">Email of an existing account</Label>
              <Input id="admin-email" type="email" {...form.register("email")} />
              {form.formState.errors.email && (
                <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-role">Role</Label>
              <select
                id="admin-role"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                {...form.register("role")}
              >
                <option value="admin">Admin</option>
                <option value="super_admin">Super admin</option>
              </select>
            </div>
            <div className="sm:col-span-3">
              <Button type="submit" disabled={form.formState.isSubmitting}>
                Add admin
              </Button>
              <p className="text-xs text-muted-foreground mt-2">
                The person must already have an account. Create it in Supabase under Authentication → Users first.
              </p>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
