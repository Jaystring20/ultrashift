import { useState } from "react";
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

const schema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
});

type Values = z.infer<typeof schema>;

export default function ClarityLogin() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: Values) => {
    setServerError(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: values.email,
      options: {
        emailRedirectTo: `${window.location.origin}/clarity-lab/dashboard`,
        shouldCreateUser: false,
      },
    });
    if (error) {
      setServerError(
        "We could not send a sign-in link. Check the email address, or ask your facilitator to confirm you are enrolled.",
      );
      return;
    }
    setSentTo(values.email);
  };

  return (
    <Layout>
      <Helmet>
        <title>Sign in | Clarity Lab</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <section className="section-padding">
        <div className="container-narrow max-w-md">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary mb-2">
            Clarity Lab
          </p>
          <h1 className="mb-4">Sign in to your dashboard</h1>

          <Card>
            <CardContent className="p-6">
              {sentTo ? (
                <div className="space-y-2">
                  <p>
                    We sent a sign-in link to <strong>{sentTo}</strong>. Open it on
                    this device to continue.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    The link only works for enrolled participants. If you do not see
                    it, check your spam folder.
                  </p>
                </div>
              ) : (
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
                    {form.formState.errors.email && (
                      <p className="text-sm text-destructive">
                        {form.formState.errors.email.message}
                      </p>
                    )}
                  </div>
                  {serverError && <p className="text-sm text-destructive">{serverError}</p>}
                  <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                    Email me a sign-in link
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
