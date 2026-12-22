import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  RECEIPT_MAX_BYTES,
  RECEIPT_TYPES,
  uploadReceipt,
} from "@/lib/clarity/receipts";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Public page opened from the private link the admin sends. No sign-in needed:
// the token in the link is the only credential.
export default function ClarityReceipt() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const validToken = UUID.test(token);

  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <Layout>
      <Helmet>
        <title>Upload your transfer receipt | Clarity Lab</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <section className="section-padding">
        <div className="container-narrow max-w-md">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary mb-2">Clarity Lab</p>
          <h1 className="mb-4">Upload your transfer receipt</h1>

          <Card>
            <CardContent className="p-6 space-y-4">
              {!validToken ? (
                <p className="text-destructive">This upload link is not valid. Ask the Clarity Lab team for a new link.</p>
              ) : done ? (
                <p>
                  Thank you. We have received your receipt and will confirm your payment shortly.
                  You will get an email with how to sign in.
                </p>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground">
                    Upload a screenshot or PDF of your bank transfer. JPG, PNG, WebP or PDF, up to 5 MB.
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
        </div>
      </section>
    </Layout>
  );
}
