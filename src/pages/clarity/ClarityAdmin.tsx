import { useCallback, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  addEnrolment,
  checkAdmin,
  confirmPayment,
  loadAdminData,
  type CohortRow,
  type EnrolmentRow,
} from "@/lib/clarity/admin";
import { getReceiptLink } from "@/lib/clarity/receipts";

const schema = z.object({
  cohortId: z.string().min(1, "Choose a cohort"),
  fullName: z.string().trim().min(1, "Enter a name").max(200),
  email: z.string().trim().email("Enter a valid email").max(255),
  paymentReference: z.string().trim().max(200).optional(),
});

type Values = z.infer<typeof schema>;

type Phase = "loading" | "signed-out" | "forbidden" | "error" | "ready";

export default function ClarityAdmin() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [cohorts, setCohorts] = useState<CohortRow[]>([]);
  const [enrolments, setEnrolments] = useState<EnrolmentRow[]>([]);
  const [pageError, setPageError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<Record<string, string>>({});
  const [receiptUrls, setReceiptUrls] = useState<Record<string, string>>({});

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { cohortId: "", fullName: "", email: "", paymentReference: "" },
  });

  const reload = useCallback(async () => {
    try {
      const admin = await checkAdmin();
      if (admin === null) return setPhase("signed-out");
      if (!admin) return setPhase("forbidden");
      const data = await loadAdminData();
      setCohorts(data.cohorts);
      setEnrolments(data.enrolments);
      if (data.cohorts.length && !form.getValues("cohortId")) {
        form.setValue("cohortId", data.cohorts[0].id);
      }
      setPageError(null);
      setPhase("ready");
    } catch (e) {
      // Never show the admin forms when the check itself failed.
      setPageError(e instanceof Error ? e.message : "Something went wrong loading the admin view.");
      setPhase("error");
    }
    // form is stable from useForm; reload only needs to run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const onAdd = async (values: Values) => {
    setPageError(null);
    try {
      await addEnrolment({
        cohortId: values.cohortId,
        email: values.email,
        fullName: values.fullName,
        paymentReference: values.paymentReference ?? "",
      });
      form.reset({ ...values, fullName: "", email: "", paymentReference: "" });
      await reload();
    } catch (e) {
      setPageError(
        e instanceof Error && e.message.includes("duplicate")
          ? "That email is already enrolled in this cohort."
          : "Could not add the participant. Check the details and try again.",
      );
    }
  };

  const onConfirm = async (row: EnrolmentRow) => {
    setBusyId(row.id);
    setNotice((n) => ({ ...n, [row.id]: "" }));
    try {
      const result = await confirmPayment(row.id);
      setNotice((n) => ({
        ...n,
        [row.id]: result.emailSent
          ? `Confirmed. Sign-in email sent to ${row.email}.`
          : `Confirmed, but the sign-in email did not send. Press "Resend sign-in email".`,
      }));
      await reload();
    } catch (e) {
      setNotice((n) => ({
        ...n,
        [row.id]: e instanceof Error ? e.message : "Could not confirm payment.",
      }));
    } finally {
      setBusyId(null);
    }
  };

  const onViewReceipt = async (row: EnrolmentRow) => {
    setNotice((n) => ({ ...n, [row.id]: "" }));
    try {
      const url = await getReceiptLink(row.id);
      setReceiptUrls((u) => ({ ...u, [row.id]: url }));
    } catch (e) {
      setNotice((n) => ({
        ...n,
        [row.id]: e instanceof Error ? e.message : "Could not open the receipt.",
      }));
    }
  };

  const onCopyReceiptLink = async (row: EnrolmentRow) => {
    const link = `${window.location.origin}/clarity-lab/receipt/${row.receipt_token}`;
    try {
      await navigator.clipboard.writeText(link);
      setNotice((n) => ({ ...n, [row.id]: "Receipt link copied. Send it to the participant." }));
    } catch {
      setNotice((n) => ({ ...n, [row.id]: `Copy this link: ${link}` }));
    }
  };

  if (phase === "signed-out") return <Navigate to="/clarity-lab/sign-in" replace />;

  const cohortName = (id: string) => cohorts.find((c) => c.id === id)?.name ?? "Unknown cohort";

  return (
    <Layout>
      <Helmet>
        <title>Clarity Lab Admin | Ultrashift</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <section className="section-padding">
        <div className="container-narrow">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary mb-2">
            Clarity Lab admin
          </p>
          <h1 className="mb-6">Enrolments and payments</h1>

          {phase === "loading" && <p className="text-muted-foreground">Loading…</p>}

          {phase === "error" && (
            <p className="text-destructive">{pageError}</p>
          )}

          {phase === "forbidden" && (
            <p className="text-destructive">
              This account is not an admin for Clarity Lab. Ask the lead facilitator to add you.
            </p>
          )}

          {phase === "ready" && (
            <div className="space-y-8">
              {pageError && <p className="text-sm text-destructive">{pageError}</p>}

              <Card>
                <CardContent className="p-6">
                  <h2 className="mb-4 text-xl">Add a participant</h2>
                  <p className="text-sm text-muted-foreground mb-4">
                    After you add someone, copy their receipt link and send it to them. They upload
                    their bank-transfer receipt there. Their account is created only when you
                    confirm the payment, and confirming needs the receipt.
                  </p>
                  <form onSubmit={form.handleSubmit(onAdd)} className="grid gap-4 sm:grid-cols-2" noValidate>
                    <div className="space-y-2">
                      <Label htmlFor="cohortId">Cohort</Label>
                      <select
                        id="cohortId"
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        {...form.register("cohortId")}
                      >
                        {cohorts.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      {form.formState.errors.cohortId && (
                        <p className="text-sm text-destructive">{form.formState.errors.cohortId.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full name</Label>
                      <Input id="fullName" {...form.register("fullName")} />
                      {form.formState.errors.fullName && (
                        <p className="text-sm text-destructive">{form.formState.errors.fullName.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" type="email" {...form.register("email")} />
                      {form.formState.errors.email && (
                        <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="paymentReference">Transfer reference (optional)</Label>
                      <Input id="paymentReference" {...form.register("paymentReference")} />
                    </div>
                    <div className="sm:col-span-2">
                      <Button type="submit" disabled={form.formState.isSubmitting || cohorts.length === 0}>
                        Add participant
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <div className="space-y-3">
                <h2 className="text-xl">Participants</h2>
                {enrolments.length === 0 && (
                  <p className="text-muted-foreground">No participants yet.</p>
                )}
                {enrolments.map((row) => (
                  <Card key={row.id}>
                    <CardContent className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-semibold">{row.full_name}</p>
                        <p className="text-sm text-muted-foreground">
                          {row.email} · {cohortName(row.cohort_id)}
                          {row.payment_reference ? ` · ref ${row.payment_reference}` : ""}
                        </p>
                        {row.receipt_uploaded_at ? (
                          <p className="text-sm text-muted-foreground mt-1">
                            Receipt received {new Date(row.receipt_uploaded_at).toLocaleDateString()}
                            {row.receipt_filename ? ` · ${row.receipt_filename}` : ""}
                          </p>
                        ) : (
                          row.payment_status === "pending" && (
                            <p className="text-sm text-muted-foreground mt-1">No receipt yet.</p>
                          )
                        )}
                        {receiptUrls[row.id] && (
                          <p className="text-sm mt-1">
                            <a
                              href={receiptUrls[row.id]}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline"
                            >
                              Open receipt (link expires in 5 minutes)
                            </a>
                          </p>
                        )}
                        {notice[row.id] && (
                          <p className="text-sm mt-1">{notice[row.id]}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant={row.payment_status === "confirmed" ? "default" : "secondary"}>
                          {row.payment_status === "confirmed" ? "Paid" : "Awaiting payment"}
                        </Badge>
                        {row.receipt_uploaded_at && (
                          <Button size="sm" variant="outline" onClick={() => onViewReceipt(row)}>
                            View receipt
                          </Button>
                        )}
                        {row.payment_status === "pending" && !row.receipt_uploaded_at && (
                          <Button size="sm" variant="outline" onClick={() => onCopyReceiptLink(row)}>
                            Copy receipt link
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant={row.payment_status === "confirmed" ? "outline" : "default"}
                          disabled={
                            busyId === row.id ||
                            (row.payment_status === "pending" && !row.receipt_uploaded_at)
                          }
                          onClick={() => onConfirm(row)}
                        >
                          {row.payment_status === "confirmed"
                            ? "Resend sign-in email"
                            : "Confirm payment"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
