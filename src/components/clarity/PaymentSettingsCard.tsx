import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { loadPaymentSettings, savePaymentSettings, type PaymentSettings } from "@/lib/clarity/settings";

const schema = z.object({
  price_ngn: z.coerce.number().int().min(0, "Enter a price of zero or more"),
  bank: z.string().trim().min(2, "Enter the bank name").max(120),
  account_name: z.string().trim().min(2, "Enter the account name").max(200),
  account_number: z
    .string()
    .trim()
    .regex(/^[0-9]{6,20}$/, "Digits only, 6 to 20 characters"),
});

type Values = z.infer<typeof schema>;

// Lets the owner change the price and bank details shown on the registration page.
// Saving also updates the price for every cohort and every unpaid enrolment.
export default function PaymentSettingsCard() {
  const { toast } = useToast();
  const [loaded, setLoaded] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { price_ngn: 0, bank: "", account_name: "", account_number: "" },
  });

  useEffect(() => {
    loadPaymentSettings()
      .then((s) => {
        if (s) form.reset(s);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
    // form is stable from useForm; load once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSave = async (values: PaymentSettings) => {
    try {
      await savePaymentSettings(values);
      toast({
        title: "Payment details saved",
        description: "The registration page and all unpaid enrolments now use these figures.",
      });
    } catch (e) {
      toast({
        title: "Not saved",
        description: e instanceof Error ? e.message : "Try again.",
        variant: "destructive",
      });
    }
  };

  if (!loaded) return null;

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="mb-1 text-xl">Payment details</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Shown on the registration page. Changing the price updates every cohort and every unpaid
          enrolment. Discounts still apply on top.
        </p>
        <form onSubmit={form.handleSubmit(onSave)} className="grid gap-4 sm:grid-cols-2" noValidate>
          <div className="space-y-2">
            <Label htmlFor="pay-price">Price (₦)</Label>
            <Input id="pay-price" type="number" min={0} {...form.register("price_ngn")} />
            {form.formState.errors.price_ngn && (
              <p className="text-sm text-destructive">{form.formState.errors.price_ngn.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="pay-bank">Bank</Label>
            <Input id="pay-bank" {...form.register("bank")} />
            {form.formState.errors.bank && (
              <p className="text-sm text-destructive">{form.formState.errors.bank.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="pay-name">Account name</Label>
            <Input id="pay-name" {...form.register("account_name")} />
            {form.formState.errors.account_name && (
              <p className="text-sm text-destructive">{form.formState.errors.account_name.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="pay-number">Account number</Label>
            <Input id="pay-number" inputMode="numeric" {...form.register("account_number")} />
            {form.formState.errors.account_number && (
              <p className="text-sm text-destructive">{form.formState.errors.account_number.message}</p>
            )}
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              Save payment details
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
