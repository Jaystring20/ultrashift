import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { RECEIPT_MAX_BYTES, RECEIPT_TYPES, uploadReceipt } from "@/lib/clarity/receipts";
import {
  applyCheckoutCode,
  friendlyError,
  loadCheckout,
  type CheckoutInfo,
} from "@/lib/clarity/admin";
import { naira } from "@/lib/clarity/settings";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Checkout, opened from the private link the team sends. The token is the only credential.
// The participant sees their programme price, can enter a discount code, sees the bank
// details, then uploads the transfer receipt. The price is fixed once a receipt is in.
export default function ClarityReceipt() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const validToken = UUID.test(token);

  const [checkout, setCheckout] = useState<CheckoutInfo | null>(null);
  const [loading, setLoading] = useState(validToken);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [code, setCode] = useState("");
  const [codeBusy, setCodeBusy] = useState(false);
  const [codeError, setCodeError] = useState<string | null>(null);
  const [codeNotice, setCodeNotice] = useState<string | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!validToken) return;
    loadCheckout(token)
      .then((info) => {
        if (!info) setLoadError("This link is not valid. Ask the Clarity Lab team for a new link.");
        setCheckout(info);
      })
      .catch((e) => setLoadError(friendlyError(e)))
      .finally(() => setLoading(false));
  }, [token, validToken]);

  const applyCode = async () => {
    setCodeBusy(true);
    setCodeError(null);
    setCodeNotice(null);
    try {
      const info = await applyCheckoutCode(token, code.trim().toUpperCase());
      if (info) setCheckout(info);
      setCode("");
      setCodeNotice("Code applied. Your price is updated below.");
    } catch (e) {
      setCodeError(friendlyError(e));
    } finally {
      setCodeBusy(false);
    }
  };

  const pickFile = (f: File | null) => {
    setError(null);
    if (!f) return setFile(null);
    if (!RECEIPT_TYPES.includes(f.type)) {
      setError("Upload a JPG, PNG, WebP or PDF file.");
      return setFile(null);
    }
    if (f.size > RECEIPT_MAX_BYTES) {
      setError("The receipt must be 5 MB or smaller.");
      return setFile(null);
    }
    setFile(f);
  };

  const submit = async () => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      await uploadReceipt(token, file);
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the receipt. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const priceLocked = checkout?.receiptUploaded || checkout?.paymentStatus === "confirmed";
  const hasCode = !!checkout?.promoCode;

  return (
    <Layout>
      <Helmet>
        <title>Checkout | Clarity Lab</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <section className="section-padding">
        <div className="container-narrow max-w-md space-y-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary mb-2">Clarity Lab</p>
            <h1 className="mb-2">Checkout</h1>
          </div>

          {!validToken || loadError ? (
            <p className="text-destructive">{loadError ?? "This link is not valid. Ask the Clarity Lab team for a new link."}</p>
          ) : loading ? (
            <p className="text-sm text-muted-foreground">Loading your checkout…</p>
          ) : checkout ? (
            <>
              <Card>
                <CardContent className="p-6 space-y-3">
                  <h2 className="text-lg font-semibold">{checkout.programme}</h2>
                  {checkout.startsOn && (
                    <p className="text-sm text-muted-foreground">Starts {new Date(checkout.startsOn).toLocaleDateString("en-NG", { dateStyle: "long" })}</p>
                  )}
                  {checkout.description && <p className="text-sm">{checkout.description}</p>}
                  <dl className="space-y-1 text-sm">
                    {checkout.listFee > checkout.amountDue && (
                      <div className="flex justify-between text-muted-foreground">
                        <dt>Original fee</dt>
                        <dd className="line-through">{naira(checkout.listFee)}</dd>
                      </div>
                    )}
                    {checkout.discount > 0 && (
                      <div className="flex justify-between">
                        <dt>Discount{checkout.promoCode ? ` (${checkout.promoCode})` : ""}</dt>
                        <dd>−{naira(checkout.discount)}</dd>
                      </div>
                    )}
                    {checkout.discount > 0 && (
                      <div className="flex justify-between font-medium">
                        <dt>You save</dt>
                        <dd>{naira(checkout.discount)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between text-base font-semibold">
                      <dt>You pay</dt>
                      <dd>{naira(checkout.amountDue)}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>

              {!priceLocked && !hasCode && (
                <Card>
                  <CardContent className="p-6 space-y-3">
                    <Label htmlFor="checkout-code">Discount code</Label>
                    {checkout.listingPrice != null && checkout.listingPrice < checkout.amountDue && (
                      <p className="text-sm">
                        A valid discount code brings your fee down to <strong>{naira(checkout.listingPrice)}</strong>.
                      </p>
                    )}
                    <div className="flex gap-2">
                      <Input
                        id="checkout-code"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="Enter your code"
                        autoCapitalize="characters"
                      />
                      <Button type="button" variant="outline" disabled={!code.trim() || codeBusy} onClick={applyCode}>
                        {codeBusy ? "Checking…" : "Apply"}
                      </Button>
                    </div>
                    {codeError && <p className="text-sm text-destructive" role="alert">{codeError}</p>}
                    {codeNotice && <p className="text-sm text-muted-foreground" role="status">{codeNotice}</p>}
                  </CardContent>
                </Card>
              )}

              {checkout.bank && !priceLocked && (
                <Card>
                  <CardContent className="p-6 space-y-2 text-sm">
                    <h2 className="text-lg font-semibold">Pay by bank transfer</h2>
                    <p>Transfer exactly <strong>{naira(checkout.amountDue)}</strong> to:</p>
                    <p>Bank: {checkout.bank.bank}</p>
                    <p>Account name: {checkout.bank.account_name}</p>
                    <p>Account number: {checkout.bank.account_number}</p>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardContent className="p-6 space-y-4">
                  <h2 className="text-lg font-semibold">Upload your transfer receipt</h2>
                  {checkout.receiptUploaded || done ? (
                    <p>
                      Thank you. We have received your receipt and will confirm your payment shortly.
                      You will get an email with how to sign in.
                    </p>
                  ) : (
                    <>
                      <p className="text-sm text-muted-foreground">
                        A screenshot or PDF of your bank transfer. JPG, PNG, WebP or PDF, up to 5 MB.
                      </p>
                      <div className="space-y-2">
                        <Label htmlFor="receipt">Receipt</Label>
                        <Input
                          id="receipt"
                          type="file"
                          accept={RECEIPT_TYPES.join(",")}
                          onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
                        />
                      </div>
                      {error && <p className="text-sm text-destructive">{error}</p>}
                      <Button className="w-full" disabled={!file || busy} onClick={submit}>
                        {busy ? "Uploading…" : "Upload receipt"}
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
            </>
          ) : null}
        </div>
      </section>
    </Layout>
  );
}
