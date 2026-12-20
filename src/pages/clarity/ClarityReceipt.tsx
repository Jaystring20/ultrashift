import { useState } from "react";
import { useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { CheckCircle2, Upload } from "lucide-react";
import {
  RECEIPT_MAX_BYTES,
  RECEIPT_TYPES,
  submitReceipt,
} from "@/lib/clarity/receipts";

const schema = z.object({
  file: z
    .custom<File | undefined>((v) => v === undefined || v instanceof File)
    .refine((f): f is File => f instanceof File, "Choose your receipt file")
    .refine((f) => f.size > 0, "Choose your receipt file")
    .refine((f) => f.size <= RECEIPT_MAX_BYTES, "The receipt must be 5 MB or smaller")
    .refine(
      (f) => (RECEIPT_TYPES as readonly string[]).includes(f.type),
      "Upload a JPG, PNG, WebP or PDF file",
    ),
});

type Values = z.infer<typeof schema>;

export default function ClarityReceipt() {
  const { token = "" } = useParams<{ token: string }>();
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { file: undefined },
  });
  const fileError = form.formState.errors.file?.message;

  const onSubmit = async (values: Values) => {
    setServerError(null);
    try {
      await submitReceipt(token, values.file as File);
      setDone(true);
    } catch (e) {
      setServerError(e instanceof Error ? e.message : "Could not save the receipt. Try again.");
    }
  };

  return (
    <Layout>
      <Helmet>
        <title>Upload your payment receipt | Clarity Lab</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <section className="section-padding">
        <div className="container-narrow max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary mb-2">
            Clarity Lab
          </p>
          <h1 className="mb-4">Upload your payment receipt</h1>

          {done ? (
            <Card>
              <CardContent className="p-6 flex gap-4">
                <CheckCircle2 className="h-6 w-6 text-primary shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Receipt received</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Thank you. Ultrashift will check your transfer and then send your sign-in email.
                    You do not need to do anything else here.
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <>
              <p className="text-muted-foreground mb-6">
                Send your bank transfer, then upload the receipt or a screenshot of it here. Once
                Ultrashift confirms the payment, your sign-in email arrives and you can start the
                journey.
              </p>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <div className="space-y-2">
                  <Label htmlFor="file">Receipt (JPG, PNG, WebP or PDF, up to 5 MB)</Label>
                  <input
                    id="file"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    className="block w-full text-sm file:mr-4 file:rounded-md file:border-0 file:bg-secondary file:px-4 file:py-3 file:text-sm file:font-medium min-h-[44px]"
                    onChange={(e) =>
                      form.setValue("file", e.target.files?.[0], { shouldValidate: true })
                    }
                  />
                  {fileError && <p className="text-sm text-destructive">{fileError}</p>}
                </div>
                {serverError && <p className="text-sm text-destructive">{serverError}</p>}
                <Button
                  type="submit"
                  className="w-full min-h-[44px]"
                  disabled={form.formState.isSubmitting}
                >
                  <Upload className="mr-2 h-4 w-4" aria-hidden="true" />
                  {form.formState.isSubmitting ? "Uploading…" : "Send receipt"}
                </Button>
              </form>
            </>
          )}
        </div>
      </section>
    </Layout>
  );
}
