import { useCallback, useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { openReceipt, receiptLinkFor } from "@/lib/clarity/receipts";
import PaymentSettingsCard from "@/components/clarity/PaymentSettingsCard";
import AdminsCard from "@/components/clarity/AdminsCard";
import DeleteAccountCard from "@/components/clarity/DeleteAccountCard";
import EnquiriesCard from "@/components/clarity/EnquiriesCard";
import AiConnectionTest from "@/components/clarity/AiConnectionTest";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProgrammesPanel } from "@/components/clarity/ProgrammesPanel";
import {
  addEnrolment,
  applyPromo,
  checkAdmin,
  confirmPayment,
  createPromo,
  friendlyError,
  loadAdminData,
  moveEnrolment,
  removePromo,
  setPromoActive,
  updatePromo,
  type CohortRow,
  type EnrolmentRow,
  type PromoRow,
} from "@/lib/clarity/admin";

const naira = (n: number | null | undefined) =>
  n == null ? "—" : `₦${Number(n).toLocaleString("en-NG")}`;

const schema = z.object({
  cohortId: z.string().min(1, "Choose a cohort"),
  fullName: z.string().trim().min(1, "Enter a name").max(200),
  email: z.string().trim().email("Enter a valid email").max(255),
  paymentReference: z.string().trim().max(200).optional(),
});

const promoSchema = z
  .object({
    code: z.string().trim().min(3, "At least 3 characters").max(40).regex(/^[A-Za-z0-9_-]+$/, "Letters, numbers, - or _ only"),
    kind: z.enum(["percent", "fixed", "both"]),
    percentOff: z.coerce.number().optional(),
    fixedOff: z.coerce.number().optional(),
    expiresAt: z.string().optional(),
    maxUses: z.coerce.number().int().positive().optional(),
    cohortId: z.string().optional(),
    showOnListing: z.boolean().optional(),
    label: z.string().trim().max(80).optional(),
  })
  .superRefine((v, ctx) => {
    if (v.kind !== "fixed" && !(v.percentOff && v.percentOff > 0 && v.percentOff <= 100)) {
      ctx.addIssue({ code: "custom", path: ["percentOff"], message: "Enter a percentage from 1 to 100" });
    }
    if (v.kind !== "percent" && !(v.fixedOff && v.fixedOff > 0)) {
      ctx.addIssue({ code: "custom", path: ["fixedOff"], message: "Enter a naira amount" });
    }
  });

type Values = z.infer<typeof schema>;
type PromoValues = z.infer<typeof promoSchema>;

type Phase = "loading" | "signed-out" | "forbidden" | "error" | "ready";

function SummaryTile({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
        <dd className="mt-1 text-lg font-semibold">{value}</dd>
      </CardContent>
    </Card>
  );
}

export default function ClarityAdmin() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [cohorts, setCohorts] = useState<CohortRow[]>([]);
  const [enrolments, setEnrolments] = useState<EnrolmentRow[]>([]);
  const [promos, setPromos] = useState<PromoRow[]>([]);
  const [pageError, setPageError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<Record<string, string>>({});
  const [view, setView] = useState<"participants" | "add" | "programmes" | "promos" | "settings" | "enquiries">("participants");

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { cohortId: "", fullName: "", email: "", paymentReference: "" },
  });

  const promoForm = useForm<PromoValues>({
    resolver: zodResolver(promoSchema),
    defaultValues: { code: "", kind: "percent", percentOff: undefined, fixedOff: undefined, expiresAt: "", maxUses: undefined, cohortId: "", showOnListing: false, label: "" },
  });

  const reload = useCallback(async () => {
    try {
      const admin = await checkAdmin();
      if (admin === null) return setPhase("signed-out");
      if (!admin) return setPhase("forbidden");
      const data = await loadAdminData();
      setCohorts(data.cohorts);
      setEnrolments(data.enrolments);
      setPromos(data.promos);
      if (data.cohorts.length && !form.getValues("cohortId")) {
        form.setValue("cohortId", data.cohorts[0].id);
      }
      setPageError(null);
      setPhase("ready");
    } catch (e) {
      // Never show the admin forms when the check itself failed.
      setPageError(friendlyError(e));
      setPhase("error");
    }
    // form is stable from useForm; reload only needs to run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const say = (id: string, message: string) => setNotice((n) => ({ ...n, [id]: message }));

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
    say(row.id, "");
    try {
      const result = await confirmPayment(row.id);
      say(
        row.id,
        result.emailSent
          ? `Confirmed. Sign-in email sent to ${row.email}.`
          : `Confirmed, but the sign-in email did not send. Press "Resend sign-in email".`,
      );
      await reload();
    } catch (e) {
      say(row.id, friendlyError(e));
    } finally {
      setBusyId(null);
    }
  };

  const onApplyPromo = async (row: EnrolmentRow, code: string) => {
    try {
      const amount = await applyPromo(row.id, code);
      say(row.id, `Code applied. ${naira(amount)} is now due.`);
      await reload();
    } catch (e) {
      say(row.id, friendlyError(e));
    }
  };

  const onRemovePromo = async (row: EnrolmentRow) => {
    try {
      await removePromo(row.id);
      say(row.id, "Code removed. The full price is due again.");
      await reload();
    } catch (e) {
      say(row.id, friendlyError(e));
    }
  };

  const onMove = async (row: EnrolmentRow, cohortId: string) => {
    try {
      await moveEnrolment(row.id, cohortId);
      say(row.id, "Moved to the new cohort.");
      await reload();
    } catch (e) {
      say(row.id, friendlyError(e));
    }
  };

  const onCreatePromo = async (values: PromoValues) => {
    try {
      await createPromo({
        code: values.code,
        kind: values.kind,
        percentOff: values.percentOff,
        fixedOff: values.fixedOff,
        expiresAt: values.expiresAt,
        maxUses: values.maxUses,
        cohortId: values.cohortId,
        showOnListing: values.showOnListing,
        label: values.label,
      });
      promoForm.reset({ ...values, code: "", percentOff: undefined, fixedOff: undefined, maxUses: undefined });
      await reload();
    } catch (e) {
      setPageError(friendlyError(e));
    }
  };

  const [editingPromoId, setEditingPromoId] = useState<string | null>(null);

  const onTogglePromo = async (promo: PromoRow) => {
    try {
      await setPromoActive(promo.id, !promo.active);
      await reload();
    } catch (e) {
      setPageError(friendlyError(e));
    }
  };

  if (phase === "signed-out") return <Navigate to="/clarity-lab/sign-in" replace />;

  const cohortName = (id: string) => cohorts.find((c) => c.id === id)?.name ?? "Unknown cohort";
  const promoCode = (id: string | null) => promos.find((p) => p.id === id)?.code ?? null;
  const promoKind = kindWatch(promoForm.watch("kind"));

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
          <h1 className="mb-6">Participants and payments</h1>

          {phase === "loading" && <p className="text-muted-foreground">Loading…</p>}

          {phase === "error" && <p className="text-destructive">{pageError}</p>}

          {phase === "forbidden" && (
            <p className="text-destructive">
              This account is not an admin for Clarity Lab. Ask the lead facilitator to add you.
            </p>
          )}

          {phase === "ready" && (
            <div className="space-y-8">
              <dl className="grid gap-4 sm:grid-cols-4" aria-label="Summary">
                <SummaryTile label="Participants" value={String(enrolments.length)} />
                <SummaryTile label="Awaiting payment" value={String(enrolments.filter((e) => e.payment_status !== "confirmed").length)} />
                <SummaryTile label="Paid" value={String(enrolments.filter((e) => e.payment_status === "confirmed").length)} />
                <SummaryTile label="Active promo codes" value={String(promos.filter((p) => p.active && (!p.expires_at || new Date(p.expires_at) > new Date()) && !(p.max_uses != null && p.uses >= p.max_uses)).length)} />
              </dl>

              <nav aria-label="Admin sections" className="flex flex-wrap gap-2 print:hidden">
                {(
                  [
                    ["participants", "Participants"],
                    ["add", "Add participant"],
                    ["programmes", "Programmes"],
                    ["promos", "Promo codes"],
                    ["settings", "Payment settings"],
                    ["enquiries", "Enquiries"],
                  ] as const
                ).map(([key, label]) => (
                  <Button
                    key={key}
                    size="sm"
                    variant={view === key ? "default" : "outline"}
                    aria-current={view === key ? "page" : undefined}
                    onClick={() => setView(key)}
                  >
                    {label}
                  </Button>
                ))}
              </nav>

              {view === "settings" && <PaymentSettingsCard />}
              {view === "settings" && <AdminsCard />}
              {view === "settings" && <DeleteAccountCard />}
              {view === "enquiries" && <EnquiriesCard />}
              {view === "settings" && <AiConnectionTest />}
              {pageError && <p className="text-sm text-destructive">{pageError}</p>}

              {view === "add" && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="mb-4 text-xl">Add a participant</h2>
                  <p className="text-sm text-muted-foreground mb-4">
                    Add them once they have registered and sent a bank transfer. Their account is
                    created when you confirm the payment.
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
                            {c.name} ({naira(c.price_ngn)})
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
              )}

              {view === "programmes" && (
                <section className="rounded-lg border bg-card p-6">
                  <ProgrammesPanel programmes={cohorts} onSaved={reload} />
                </section>
              )}

              {view === "promos" && (
              <Card>
                <CardContent className="p-6">
                  <h2 className="mb-4 text-xl">Promo codes</h2>
                  <p className="mb-4 text-sm text-muted-foreground">
                    A code lowers the price someone pays. For Take Off 2027, a fixed ₦35,000 off a ₦65,000 programme
                    gives ₦30,000. Tick "Show on programme listing" to advertise its price publicly; the code itself is never shown.
                  </p>
                  <form onSubmit={promoForm.handleSubmit(onCreatePromo)} className="grid gap-4 sm:grid-cols-3" noValidate>
                    <div className="space-y-2">
                      <Label htmlFor="promo-code">Code</Label>
                      <Input id="promo-code" placeholder="EARLYBIRD" {...promoForm.register("code")} />
                      {promoForm.formState.errors.code && (
                        <p className="text-sm text-destructive">{promoForm.formState.errors.code.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="promo-kind">Type</Label>
                      <select
                        id="promo-kind"
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        {...promoForm.register("kind")}
                      >
                        <option value="percent">Percentage off</option>
                        <option value="fixed">Fixed amount off</option>
                        <option value="both">Percentage and fixed amount</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="promo-expires">Expires on (optional)</Label>
                      <Input id="promo-expires" type="date" {...promoForm.register("expiresAt")} />
                      {promoForm.formState.errors.expiresAt && (
                        <p className="text-sm text-destructive">{promoForm.formState.errors.expiresAt.message}</p>
                      )}
                    </div>
                    {promoKind !== "fixed" && (
                      <div className="space-y-2">
                        <Label htmlFor="promo-percent">Percent off</Label>
                        <Input id="promo-percent" type="number" min={1} max={100} {...promoForm.register("percentOff")} />
                        {promoForm.formState.errors.percentOff && (
                          <p className="text-sm text-destructive">{promoForm.formState.errors.percentOff.message}</p>
                        )}
                      </div>
                    )}
                    {promoKind !== "percent" && (
                      <div className="space-y-2">
                        <Label htmlFor="promo-fixed">Naira off</Label>
                        <Input id="promo-fixed" type="number" min={1} {...promoForm.register("fixedOff")} />
                        {promoForm.formState.errors.fixedOff && (
                          <p className="text-sm text-destructive">{promoForm.formState.errors.fixedOff.message}</p>
                        )}
                      </div>
                    )}
                    <div className="space-y-2">
                      <Label htmlFor="promo-max">Max uses (optional)</Label>
                      <Input id="promo-max" type="number" min={1} {...promoForm.register("maxUses")} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="promo-cohort">Only for programme (optional)</Label>
                      <select
                        id="promo-cohort"
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        {...promoForm.register("cohortId")}
                      >
                        <option value="">Any programme</option>
                        {cohorts.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2 sm:col-span-3">
                      <Label htmlFor="promo-label">Group label (optional, for your records, e.g. "Diaspora partners")</Label>
                      <Input id="promo-label" placeholder="Group name" {...promoForm.register("label")} />
                    </div>
                    <div className="flex items-center gap-2 sm:col-span-3">
                      <input id="promo-listing" type="checkbox" className="h-4 w-4" {...promoForm.register("showOnListing")} />
                      <Label htmlFor="promo-listing">Show this code's price on the public programme page (the code itself is never shown)</Label>
                    </div>
                    <div className="sm:col-span-3">
                      <Button type="submit" disabled={promoForm.formState.isSubmitting}>
                        Create code
                      </Button>
                    </div>
                  </form>

                  <div className="mt-6 divide-y">
                    {promos.length === 0 && <p className="text-sm text-muted-foreground">No codes yet.</p>}
                    {promos.map((p) => {
                      const expired = p.expires_at != null && new Date(p.expires_at) <= new Date();
                      const used = p.max_uses != null && p.uses >= p.max_uses;
                      return (
                        <div key={p.id} className="py-3 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="font-semibold">
                                {p.code}
                                {p.label ? <span className="ml-2 text-sm font-normal text-muted-foreground">({p.label})</span> : null}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {describePromo(p)} · used {p.uses}
                                {p.max_uses != null ? ` of ${p.max_uses}` : " · no use limit"}
                                {" · "}
                                {p.expires_at ? `expires ${new Date(p.expires_at).toLocaleDateString("en-NG")}` : "no end date"}
                                {p.cohort_id ? ` · ${cohortName(p.cohort_id)} only` : ""}
                                {p.show_on_listing ? " · shown on programme page" : ""}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant={p.active && !expired && !used ? "default" : "secondary"}>
                                {!p.active ? "Off" : expired ? "Expired" : used ? "Used up" : "Active"}
                              </Badge>
                              <Button size="sm" variant="outline" onClick={() => setEditingPromoId(editingPromoId === p.id ? null : p.id)}>
                                {editingPromoId === p.id ? "Close" : "Edit"}
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => onTogglePromo(p)}>
                                {p.active ? "Turn off" : "Turn on"}
                              </Button>
                            </div>
                          </div>
                          {editingPromoId === p.id && (
                            <PromoEditor
                              promo={p}
                              onSaved={async () => {
                                setEditingPromoId(null);
                                await reload();
                              }}
                              onError={(message) => setPageError(message)}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
              )}

              {view === "participants" && (
              <div className="space-y-3">
                <h2 className="text-xl">Participants</h2>
                {enrolments.length === 0 && <p className="text-muted-foreground">No participants yet.</p>}
                {enrolments.map((row) => (
                  <EnrolmentCard
                    key={row.id}
                    row={row}
                    cohorts={cohorts}
                    cohortName={cohortName}
                    appliedCode={promoCode(row.promo_code_id)}
                    busy={busyId === row.id}
                    notice={notice[row.id]}
                    onConfirm={() => onConfirm(row)}
                    onApplyPromo={(code) => onApplyPromo(row, code)}
                    onRemovePromo={() => onRemovePromo(row)}
                    onMove={(cohortId) => onMove(row, cohortId)}
                  />
                ))}
              </div>
              )}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}

function kindWatch(kind: PromoValues["kind"] | undefined) {
  return kind ?? "percent";
}

function describePromo(p: PromoRow): string {
  const parts: string[] = [];
  if (p.kind !== "fixed" && p.percent_off != null) parts.push(`${p.percent_off}% off`);
  if (p.kind !== "percent" && p.fixed_off_ngn != null) parts.push(`${naira(p.fixed_off_ngn)} off`);
  return parts.join(" + ");
}

interface CardProps {
  row: EnrolmentRow;
  cohorts: CohortRow[];
  cohortName: (id: string) => string;
  appliedCode: string | null;
  busy: boolean;
  notice?: string;
  onConfirm: () => void;
  onApplyPromo: (code: string) => void;
  onRemovePromo: () => void;
  onMove: (cohortId: string) => void;
}

function EnrolmentCard({
  row,
  cohorts,
  cohortName,
  appliedCode,
  busy,
  notice,
  onConfirm,
  onApplyPromo,
  onRemovePromo,
  onMove,
}: CardProps) {
  const [code, setCode] = useState("");
  const [moveTo, setMoveTo] = useState(row.cohort_id);
  const [receiptNote, setReceiptNote] = useState<string | null>(null);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(receiptLinkFor(row.receipt_token));
      setReceiptNote("Receipt link copied. Send it to the participant.");
    } catch {
      setReceiptNote("Could not copy. The link is " + receiptLinkFor(row.receipt_token));
    }
  };

  const view = async () => {
    try {
      await openReceipt(row.id);
      setReceiptNote(null);
    } catch (e) {
      setReceiptNote(e instanceof Error ? e.message : "Could not open the receipt.");
    }
  };
  const pending = row.payment_status !== "confirmed";
  const reg = row.registration_data;

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold">
              {row.full_name}
              {row.source === "registration_form" && (
                <span className="ml-2 text-xs font-normal text-muted-foreground">from the registration form</span>
              )}
            </p>
            <p className="text-sm text-muted-foreground">
              {row.email} · {cohortName(row.cohort_id)}
              {row.payment_reference ? ` · ref ${row.payment_reference}` : ""}
            </p>
            <p className="text-sm mt-1">
              Price {naira(row.base_price_ngn)}
              {row.discount_ngn > 0 ? ` − ${naira(row.discount_ngn)}` : ""} ={" "}
              <strong>{naira(row.amount_due_ngn)}</strong>
              {appliedCode ? ` (code ${appliedCode})` : ""}
            {row.receipt_uploaded_at && (
              <span className="block text-sm">
                Receipt uploaded {new Date(row.receipt_uploaded_at).toLocaleString("en-NG")}
                {row.receipt_filename ? ` (${row.receipt_filename})` : ""}
              </span>
            )}
            {receiptNote && <span className="block text-sm">{receiptNote}</span>}
            </p>
            {notice && <p className="text-sm mt-1">{notice}</p>}
          </div>
          <div className="flex items-center gap-3">
            <Badge variant={row.payment_status === "confirmed" ? "default" : "secondary"}>
              {row.payment_status === "confirmed" ? "Paid" : "Awaiting payment"}
            </Badge>
            {pending && (
              <Button size="sm" variant="outline" onClick={copyLink}>
                Copy checkout link
              </Button>
            )}
            {row.user_id && (
              <Button asChild size="sm" variant="outline">
                <Link to={`/clarity-lab/admin/participants/${row.id}`}>View responses</Link>
              </Button>
            )}
            {row.receipt_uploaded_at && (
              <Button size="sm" variant="outline" onClick={view}>
                View receipt
              </Button>
            )}
            <Button
              size="sm"
              variant={pending ? "default" : "outline"}
              disabled={busy || (pending && !row.receipt_uploaded_at)}
              title={pending && !row.receipt_uploaded_at ? "Waiting for the participant's receipt" : undefined}
              onClick={onConfirm}
            >
              {pending ? "Confirm payment" : "Resend sign-in email"}
            </Button>
          </div>
        </div>

        {pending && (
          <div className="grid gap-3 sm:grid-cols-2 border-t pt-3">
            <div className="flex gap-2 items-end">
              <div className="flex-1 space-y-1">
                <Label htmlFor={`code-${row.id}`}>Promo code</Label>
                <Input
                  id={`code-${row.id}`}
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder={appliedCode ?? "Enter a code"}
                  disabled={!!appliedCode}
                />
              </div>
              {appliedCode ? (
                <Button size="sm" variant="outline" onClick={onRemovePromo}>
                  Remove
                </Button>
              ) : (
                <Button size="sm" variant="outline" disabled={!code.trim()} onClick={() => onApplyPromo(code)}>
                  Apply
                </Button>
              )}
            </div>
            <div className="flex gap-2 items-end">
              <div className="flex-1 space-y-1">
                <Label htmlFor={`move-${row.id}`}>Cohort</Label>
                <select
                  id={`move-${row.id}`}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={moveTo}
                  onChange={(e) => setMoveTo(e.target.value)}
                >
                  {cohorts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <Button size="sm" variant="outline" disabled={moveTo === row.cohort_id} onClick={() => onMove(moveTo)}>
                Move
              </Button>
            </div>
          </div>
        )}

        {reg && (
          <details className="text-sm border-t pt-3">
            <summary className="cursor-pointer text-muted-foreground">Registration details</summary>
            <dl className="mt-2 grid gap-1 sm:grid-cols-[140px_1fr]">
              <dt className="text-muted-foreground">Phone</dt>
              <dd>{reg.phone || "—"}</dd>
              <dt className="text-muted-foreground">City</dt>
              <dd>{reg.city || "—"}</dd>
              <dt className="text-muted-foreground">Occupation</dt>
              <dd>{reg.occupation || "—"}</dd>
              <dt className="text-muted-foreground">Focus</dt>
              <dd>{[...(reg.focusAreas ?? []), reg.otherFocus].filter(Boolean).join(", ") || "—"}</dd>
              <dt className="text-muted-foreground">Why join</dt>
              <dd>{reg.whyJoin || "—"}</dd>
              <dt className="text-muted-foreground">Expectations</dt>
              <dd>{reg.expectations || "—"}</dd>
            </dl>
          </details>
        )}
      </CardContent>
    </Card>
  );
}

// Edit a code's end date, use limit and listing visibility. Changing these never changes
// the discount a registration already has.
function PromoEditor({
  promo,
  onSaved,
  onError,
}: {
  promo: PromoRow;
  onSaved: () => Promise<void>;
  onError: (message: string) => void;
}) {
  const [expires, setExpires] = useState(promo.expires_at ? promo.expires_at.slice(0, 10) : "");
  const [maxUses, setMaxUses] = useState(promo.max_uses != null ? String(promo.max_uses) : "");
  const [listing, setListing] = useState(promo.show_on_listing);
  const [label, setLabel] = useState(promo.label ?? "");
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      const limit = maxUses.trim() === "" ? null : Number(maxUses);
      if (limit !== null && (!Number.isInteger(limit) || limit < 1)) {
        onError("The use limit must be a whole number of at least 1, or left empty for no limit.");
        return;
      }
      await updatePromo({ id: promo.id, expiresAt: expires, maxUses: limit, showOnListing: listing, label });
      await onSaved();
    } catch (e) {
      onError(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-4 rounded-md border p-4 sm:grid-cols-3">
      <div className="space-y-2">
        <Label htmlFor={`edit-expires-${promo.id}`}>End date (optional)</Label>
        <Input id={`edit-expires-${promo.id}`} type="date" value={expires} onChange={(e) => setExpires(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`edit-max-${promo.id}`}>Use limit (optional)</Label>
        <Input id={`edit-max-${promo.id}`} type="number" min={1} value={maxUses} onChange={(e) => setMaxUses(e.target.value)} />
      </div>
      <div className="space-y-2">
        <Label htmlFor={`edit-label-${promo.id}`}>Group label (optional)</Label>
        <Input id={`edit-label-${promo.id}`} value={label} onChange={(e) => setLabel(e.target.value)} />
      </div>
      <div className="flex items-center gap-2 self-end">
        <input id={`edit-listing-${promo.id}`} type="checkbox" className="h-4 w-4" checked={listing} onChange={(e) => setListing(e.target.checked)} />
        <Label htmlFor={`edit-listing-${promo.id}`}>Show on programme page</Label>
      </div>
      <p className="text-sm text-muted-foreground sm:col-span-3">
        Earlier registrations keep the discount they already got. Leave the date or limit empty to remove it.
      </p>
      <div className="sm:col-span-3">
        <Button size="sm" onClick={save} disabled={busy}>Save code</Button>
      </div>
    </div>
  );
}
