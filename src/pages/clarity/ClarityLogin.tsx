import { useEffect, useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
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

const emailSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
});

const passwordSchema = z.object({
  email: z.string().trim().email("Enter a valid email").max(255),
  password: z.string().min(1, "Enter your password").max(200),
});

type EmailValues = z.infer<typeof emailSchema>;
type PasswordValues = z.infer<typeof passwordSchema>;
type Mode = "password" | "link" | "reset";

// Only allow in-app Clarity Lab paths as the destination after sign-in.
function safeNext(value: string | null): string {
  if (value && value.startsWith("/clarity-lab") && !value.startsWith("//") && !value.includes("\\")) {
    return value;
  }
  return "/clarity-lab/dashboard";
}

export default function ClarityLogin() {
  const [searchParams] = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const [mode, setMode] = useState<Mode>("password");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [signedIn, setSignedIn] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // If a session already exists on this device, skip the form and go to the dashboard.
  // INITIAL_SESSION fires once Supabase has read any session from storage or the URL.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "INITIAL_SESSION" || event === "SIGNED_IN") {
        setSignedIn(Boolean(session));
        setChecking(false);
      }
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const linkForm = useForm<EmailValues>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });

  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { email: "", password: "" },
  });

  const [resetSent, setResetSent] = useState(false);

  const sendReset = async (values: EmailValues) => {
    setServerError(null);
    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${window.location.origin}/clarity-lab/reset-password`,
    });
    if (error) {
      const limited = error.status === 429 || error.code === "over_email_send_rate_limit";
      setServerError(
        limited
          ? "Too many emails were requested recently. Please wait about an hour, then try once more."
          : "We could not send the reset email. Try again in a moment.",
      );
      return;
    }
    // Same message whether or not the email has an account, so the form reveals nothing.
    setResetSent(true);
  };

  const sendLink = async (values: EmailValues) => {
    setServerError(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: values.email,
      options: {
        emailRedirectTo: `${window.location.origin}${next}`,
        shouldCreateUser: false,
      },
    });
    if (error) {
      const limited = error.status === 429 || error.code === "over_email_send_rate_limit";
      setServerError(
        limited
          ? "Too many sign-in links were requested recently. Please wait about an hour, then try once more."
          : "We could not send a sign-in link. Check the email address, or ask your facilitator to confirm you are enrolled.",
      );
      return;
    }
    setSentTo(values.email);
  };

  const signInWithPassword = async (values: PasswordValues) => {
    setServerError(null);
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });
    if (error) {
      // Same message for a wrong password and an unknown email, so the form reveals nothing.
      setServerError("That email and password do not match. Check them, or use the sign-in link instead.");
    }
    // On success the SIGNED_IN event above takes over and redirects.
  };

  if (checking) return null;
  if (signedIn) return <Navigate to={next} replace />;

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
                    We sent a sign-in link to <strong>{sentTo}</strong>. Open it on this device to
                    continue.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    The link only works for enrolled participants. If you do not see it, check your
                    spam folder.
                  </p>
                </div>
              ) : mode === "reset" ? (
                resetSent ? (
                  <p>
                    If an account exists for that email, we have sent a link to choose a new
                    password. Check your spam folder if it does not arrive.
                  </p>
                ) : (
                  <form onSubmit={linkForm.handleSubmit(sendReset)} className="space-y-4" noValidate>
                    <div className="space-y-2">
                      <Label htmlFor="reset-email">Email</Label>
                      <Input id="reset-email" type="email" autoComplete="email" {...linkForm.register("email")} />
                      {linkForm.formState.errors.email && (
                        <p className="text-sm text-destructive">{linkForm.formState.errors.email.message}</p>
                      )}
                    </div>
                    {serverError && <p className="text-sm text-destructive">{serverError}</p>}
                    <Button type="submit" className="w-full" disabled={linkForm.formState.isSubmitting}>
                      Email me a reset link
                    </Button>
                    <button
                      type="button"
                      className="w-full text-sm text-muted-foreground hover:text-foreground"
                      onClick={() => {
                        setServerError(null);
                        setMode("password");
                      }}
                    >
                      Back to sign in
                    </button>
                  </form>
                )
              ) : mode === "password" ? (
                <form
                  onSubmit={passwordForm.handleSubmit(signInWithPassword)}
                  className="space-y-4"
                  noValidate
                >
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" autoComplete="email" {...passwordForm.register("email")} />
                    {passwordForm.formState.errors.email && (
                      <p className="text-sm text-destructive">
                        {passwordForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      autoComplete="current-password"
                      {...passwordForm.register("password")}
                    />
                    {passwordForm.formState.errors.password && (
                      <p className="text-sm text-destructive">
                        {passwordForm.formState.errors.password.message}
                      </p>
                    )}
                  </div>
                  {serverError && <p className="text-sm text-destructive">{serverError}</p>}
                  <Button type="submit" className="w-full" disabled={passwordForm.formState.isSubmitting}>
                    Sign in
                  </Button>
                  <button
                    type="button"
                    className="w-full text-sm text-muted-foreground hover:text-foreground"
                    onClick={() => {
                      setServerError(null);
                      setMode("link");
                    }}
                  >
                    No password yet? Email me a sign-in link instead
                  </button>
                  <button
                    type="button"
                    className="w-full text-sm text-muted-foreground hover:text-foreground"
                    onClick={() => {
                      setServerError(null);
                      setResetSent(false);
                      setMode("reset");
                    }}
                  >
                    Forgot password?
                  </button>
                </form>
              ) : (
                <form onSubmit={linkForm.handleSubmit(sendLink)} className="space-y-4" noValidate>
                  <div className="space-y-2">
                    <Label htmlFor="link-email">Email</Label>
                    <Input id="link-email" type="email" autoComplete="email" {...linkForm.register("email")} />
                    {linkForm.formState.errors.email && (
                      <p className="text-sm text-destructive">{linkForm.formState.errors.email.message}</p>
                    )}
                  </div>
                  {serverError && <p className="text-sm text-destructive">{serverError}</p>}
                  <Button type="submit" className="w-full" disabled={linkForm.formState.isSubmitting}>
                    Email me a sign-in link
                  </Button>
                  <button
                    type="button"
                    className="w-full text-sm text-muted-foreground hover:text-foreground"
                    onClick={() => {
                      setServerError(null);
                      setMode("password");
                    }}
                  >
                    Sign in with a password instead
                  </button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </Layout>
  );
}
