import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { SUPABASE_URL } from "@/lib/supabase";
import { friendlyError, loadPublicProgrammes, type PublicProgramme } from "@/lib/clarity/admin";
import { naira } from "@/lib/clarity/settings";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const schema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(200),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().max(30).optional(),
  website: z.string().optional(), // hidden honeypot, must stay empty
});
type Values = z.infer<typeof schema>;

type Result = { status: "created"; checkoutUrl: string } | { status: "check_email" } | { status: "contact" } | null;

// Register for a programme from its page. A new registration gets its checkout link on
// screen; an email that is already registered is told to check its inbox, and nothing about
// that registration is shown.
export default function ClarityRegister() {
  const [params] = useSearchParams();
  const programmeId = params.get("programme") ?? "";
  const validId = UUID.test(programmeId);

  const [programme, setProgramme] = useState<PublicProgramme | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<Result>(null);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: "", email: "", phone: "", website: "" },
  });

  useEffect(() => {
    loadPublicProgrammes()
      .then((list) => {
        const found = list.find((p) => p.id === programmeId) ?? null;
        if (!found) setLoadError("This programme is not open for registration.");
        setProgramme(found);
      })
      .catch((e) => setLoadError(friendlyError(e)))
      .finally(() => setLoading(false));
  }, [programmeId]);

  const onSubmit = async (values: Values) => {
    setSubmitError(null);
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/public-register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programmeId,
          fullName: values.fullName,
          email: values.email,
          phone: values.phone ?? "",
          website: values.website ?? "",
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string; status?: string; checkoutUrl?: string };
      if (!res.ok) {
        setSubmitError(body.error ?? "Could not register. Try again.");
        return;
      }
      if (body.status === "created" && body.checkoutUrl) {
        setResult({ status: "created", checkoutUrl: body.checkoutUrl });
      } else if (body.status === "check_email") {
        setResult({ status: "check_email" });
      } else {
        setResult({ status: "contact" });
      }
    } catch {
      setSubmitError("Could not register. Check your connection and try again.");
    }
  };

  const offer = programme && programme.code_price != null && programme.code_price < programme.price;

  return (
    <Layout>
      <Helmet>
        <title>Register | Clarity Lab</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <section className="section-padding">
        <div className="container-narrow max-w-md space-y-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary mb-2">Clarity Lab</p>
            <h1 className="mb-2">Register</h1>
          </div>

          {!validId || loadError ? (
            <p className="text-destructive">{loadError ?? "Choose a programme from the programmes page."}</p>
          ) : loading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : programme ? (
            <>
              <Card>
                <CardContent className="p-6 space-y-2">
                  <h2 className="text-lg font-semibold">{programme.name}</h2>
                  <p className="text-sm">
                    {offer
                      ? `${naira(programme.price)}, or ${naira(programme.code_price)} with a valid discount code (entered at checkout).`
                      : `${naira(programme.price)}.`}
                  </p>
                </CardContent>
              </Card>

              {result?.status === "created" && (
                <Card>
                  <CardContent className="p-6 space-y-4">
                    <p>Thank you. Your place is held. Continue to checkout to enter a discount code (if you have one) and pay by bank transfer.</p>
                    <Button asChild className="w-full">
                      <a href={result.checkoutUrl}>Continue to checkout</a>
                    </Button>
                  </CardContent>
                </Card>
              )}

              {result?.status === "contact" && (
                <Card>
                  <CardContent className="p-6 space-y-3">
                    <p>
                      Your place is saved. To get your checkout link, contact Ultrashift Limited using the details on
                      this site, and quote the email you registered with. We will send your link.
                    </p>
                    <p className="text-sm">
                      <Link to="/clarity-lab/programmes" className="underline">Back to programmes</Link>
                    </p>
                  </CardContent>
                </Card>
              )}

              {result?.status === "check_email" && (
                <Card>
                  <CardContent className="p-6 space-y-3">
                    <p>
                      If this email is new, your checkout link is on its way. Check your inbox. If you do not see it
                      within a few minutes, check your spam folder. If you have not received it, contact Ultrashift
                      Limited using the details on this site.
                    </p>
                    <p className="text-sm">
                      <Link to="/clarity-lab/programmes" className="underline">Back to programmes</Link>
                    </p>
                  </CardContent>
                </Card>
              )}

              {!result && (
                <Card>
                  <CardContent className="p-6">
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
                      <div className="space-y-2">
                        <Label htmlFor="reg-name">Full name</Label>
                        <Input id="reg-name" autoComplete="name" {...form.register("fullName")} />
                        {form.formState.errors.fullName && (
                          <p className="text-sm text-destructive">{form.formState.errors.fullName.message}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="reg-email">Email</Label>
                        <Input id="reg-email" type="email" autoComplete="email" {...form.register("email")} />
                        {form.formState.errors.email && (
                          <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="reg-phone">Phone (optional)</Label>
                        <Input id="reg-phone" type="tel" autoComplete="tel" {...form.register("phone")} />
                      </div>
                      {/* Honeypot: hidden from people, filled in only by bots. */}
                      <div aria-hidden="true" className="absolute -left-[9999px] h-0 overflow-hidden">
                        <label htmlFor="reg-website">Website</label>
                        <input id="reg-website" tabIndex={-1} autoComplete="off" {...form.register("website")} />
                      </div>
                      {submitError && <p className="text-sm text-destructive" role="alert">{submitError}</p>}
                      <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting ? "Registering…" : "Register"}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              )}
            </>
          ) : null}
        </div>
      </section>
    </Layout>
  );
}
