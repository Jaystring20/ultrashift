import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Layout } from "@/components/layout/Layout";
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
type Status = "checking" | "ready" | "expired" | "done";

// Opened from the password reset email. Supabase signs the person in for this
// session only, so they can set a new password without knowing the old one.
export default function ClarityResetPassword() {
  const [status, setStatus] = useState<Status>("checking");
  const [serverError, setServerError] = useState<string | null>(null);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirm: "" },
  });

  useEffect(() => {
    // PASSWORD_RECOVERY fires when the reset link is opened. INITIAL_SESSION covers
    // a page reload after the link has already been used once.
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (event === "INITIAL_SESSION" && session)) {
        setStatus("ready");
      } else if (event === "INITIAL_SESSION") {
        setStatus("expired");
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const onSubmit = async (values: Values) => {
    setServerError(null);
    const { error } = await supabase.auth.updateUser({ password: values.password });
    if (error) {
      setServerError("Could not save the new password. Try again.");
      return;
    }
    setStatus("done");
  };

  if (status === "done") return <Navigate to="/clarity-lab/dashboard" replace />;

  return (
    <Layout>
      <Helmet>
        <title>Reset password | Clarity Lab</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <section className="section-padding">
        <div className="container-narrow max-w-md">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary mb-2">Clarity Lab</p>
          <h1 className="mb-4">Choose a new password</h1>

          <Card>
            <CardContent className="p-6">
              {status === "checking" && <p className="text-muted-foreground">Checking your link…</p>}

              {status === "expired" && (
                <div className="space-y-3">
                  <p>This reset link has expired or has already been used.</p>
                  <Link to="/clarity-lab/sign-in" className="underline">
                    Request a new one from the sign-in page
                  </Link>
                </div>
              )}

              {status === "ready" && (
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
                  <div className="space-y-2">
                    <Label htmlFor="new-password">New password</Label>
                    <Input id="new-password" type="password" autoComplete="new-password" {...form.register("password")} />
                    {form.formState.errors.password && (
                      <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm new password</Label>
                    <Input id="confirm-password" type="password" autoComplete="new-password" {...form.register("confirm")} />
                    {form.formState.errors.confirm && (
                      <p className="text-sm text-destructive">{form.formState.errors.confirm.message}</p>
                    )}
                  </div>
                  {serverError && <p className="text-sm text-destructive">{serverError}</p>}
                  <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                    Save new password
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </Layout>
  );
}
