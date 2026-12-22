import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";

const schema = z
  .object({
    password: z.string().min(10, "Use at least 10 characters").max(200),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "The two passwords do not match",
  });

type Values = z.infer<typeof schema>;

// Lets a signed-in person set or change the password they use with email sign-in.
export default function SetPassword() {
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirm: "" },
  });

  const onSubmit = async (values: Values) => {
    setServerError(null);
    const { error } = await supabase.auth.updateUser({ password: values.password });
    if (error) {
      setServerError("Could not save the password. Try again.");
      return;
    }
    form.reset();
    setDone(true);
  };

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Account</p>
        <h2 className="text-lg font-semibold mb-1">Set a password</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Sign in with your email and this password next time, so you don&apos;t need a link each visit.
        </p>
        {done && <p className="text-sm mb-4">Password saved. You can use it next time you sign in.</p>}
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
          <div className="space-y-2">
            <Label htmlFor="new-password">New password</Label>
            <Input id="new-password" type="password" autoComplete="new-password" {...form.register("password")} />
            {form.formState.errors.password && (
              <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm password</Label>
            <Input id="confirm-password" type="password" autoComplete="new-password" {...form.register("confirm")} />
            {form.formState.errors.confirm && (
              <p className="text-sm text-destructive">{form.formState.errors.confirm.message}</p>
            )}
          </div>
          {serverError && <p className="text-sm text-destructive sm:col-span-2">{serverError}</p>}
          <div className="sm:col-span-2">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              Save password
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
