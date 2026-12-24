// Admin: create and edit programmes (lab sessions) with their fee and publish state.
// The "Registrations" holding cohort is not shown here.

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { type CohortRow, friendlyError, programmeImageUrl, saveProgramme, uploadProgrammeImage } from "@/lib/clarity/admin";
import { naira } from "@/lib/clarity/settings";

const schema = z.object({
  name: z.string().trim().min(3, "At least 3 characters").max(120),
  description: z.string().trim().max(1000).optional(),
  startsOn: z.string().optional(),
  price: z.coerce.number({ invalid_type_error: "Enter the price" }).int().min(1, "Enter the price"),
  listFee: z.coerce.number().int().min(0).optional(),
  published: z.boolean(),
});
type Values = z.infer<typeof schema>;

const EMPTY: Values = { name: "", description: "", startsOn: "", price: 0, listFee: undefined, published: false };

interface Props {
  programmes: CohortRow[];
  onSaved: () => Promise<void>;
}

export function ProgrammesPanel({ programmes, onSaved }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [imageBusy, setImageBusy] = useState(false);

  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: EMPTY });

  const startEdit = (p: CohortRow) => {
    setEditingId(p.id);
    setMessage(null);
    setError(null);
    form.reset({
      name: p.name,
      description: p.description ?? "",
      startsOn: p.starts_on ?? "",
      price: p.price_ngn,
      listFee: p.list_fee_ngn ?? undefined,
      published: p.published,
    });
  };

  const reset = () => {
    setEditingId(null);
    form.reset(EMPTY);
  };

  const onSubmit = async (values: Values) => {
    setError(null);
    setMessage(null);
    if (values.listFee != null && values.listFee < values.price) {
      form.setError("listFee", { message: "The original fee must be at least the programme price" });
      return;
    }
    try {
      await saveProgramme({
        id: editingId ?? undefined,
        name: values.name,
        description: values.description,
        startsOn: values.startsOn,
        listFee: values.listFee,
        price: values.price,
        published: values.published,
      });
      setMessage(editingId ? "Programme saved." : "Programme created.");
      reset();
      await onSaved();
    } catch (e) {
      setError(friendlyError(e));
    }
  };

  const visible = programmes.filter((p) => p.name !== "Registrations");
  const editing = visible.find((p) => p.id === editingId) ?? null;

  const onImage = async (file: File | null) => {
    if (!file || !editingId) return;
    setImageBusy(true);
    setError(null);
    setMessage(null);
    try {
      await uploadProgrammeImage(editingId, file);
      setMessage("Image saved. It shows on the programme page.");
      await onSaved();
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setImageBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <section aria-labelledby="programmes-heading">
        <h2 id="programmes-heading" className="mb-4 text-xl">Programmes</h2>
        {visible.length === 0 && <p className="text-sm text-muted-foreground">No programmes yet.</p>}
        <ul className="space-y-3">
          {visible.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border p-3">
              <div>
                <p className="font-medium">{p.name}</p>
                <p className="text-sm text-muted-foreground">
                  {p.starts_on ? `Starts ${p.starts_on} · ` : ""}
                  {p.list_fee_ngn != null && p.list_fee_ngn !== p.price_ngn ? `Original fee ${naira(p.list_fee_ngn)} · ` : ""}
                  Price {naira(p.price_ngn)} · {p.published ? "Published" : "Not published"}
                </p>
              </div>
              <Button size="sm" variant="outline" onClick={() => startEdit(p)}>Edit</Button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="programme-form-heading">
        <h2 id="programme-form-heading" className="mb-4 text-xl">
          {editingId ? "Edit programme" : "Add a programme"}
        </h2>
        {editing && (
          <div className="mb-6 space-y-2">
            <Label htmlFor="prog-image">Programme image (JPG, PNG or WebP)</Label>
            {programmeImageUrl(editing.image_path) && (
              <img
                src={programmeImageUrl(editing.image_path) ?? undefined}
                alt=""
                className="h-auto max-h-96 w-auto max-w-full rounded-md border"
              />
            )}
            <Input
              id="prog-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={imageBusy}
              onChange={(e) => onImage(e.target.files?.[0] ?? null)}
            />
            <p className="text-sm text-muted-foreground">{imageBusy ? "Uploading…" : "Choose a new file to replace the image."}</p>
          </div>
        )}
        {!editing && <p className="mb-6 text-sm text-muted-foreground">Save the programme first, then you can add its image.</p>}
        <p className="mb-4 text-sm text-muted-foreground">
          Price without a code is what someone pays with no code. Full fee is the higher amount shown crossed out
          beside it; leave it blank to show the price only. The lower price a code gives (for Take Off 2027, ₦30,000)
          comes from a discount code, created in Promo codes below.
        </p>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2" noValidate>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="prog-name">Programme name</Label>
            <Input id="prog-name" placeholder="Clarity Lab Take Off 2027" {...form.register("name")} />
            {form.formState.errors.name && <p className="text-sm text-destructive">{form.formState.errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="prog-start">Starts on (optional)</Label>
            <Input id="prog-start" type="date" {...form.register("startsOn")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="prog-list">Full fee, crossed out on the listing (optional)</Label>
            <Input id="prog-list" type="number" min={0} {...form.register("listFee")} />
            {form.formState.errors.listFee && <p className="text-sm text-destructive">{form.formState.errors.listFee.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="prog-price">Price without a code (what people pay by default)</Label>
            <Input id="prog-price" type="number" min={0} {...form.register("price")} />
            {form.formState.errors.price && <p className="text-sm text-destructive">{form.formState.errors.price.message}</p>}
          </div>
          <div className="flex items-center gap-2 self-end">
            <input id="prog-published" type="checkbox" className="h-4 w-4" {...form.register("published")} />
            <Label htmlFor="prog-published">Published (open for registration)</Label>
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="prog-desc">Description (optional)</Label>
            <Textarea id="prog-desc" rows={3} {...form.register("description")} />
          </div>
          {error && <p className="text-sm text-destructive sm:col-span-2" role="alert">{error}</p>}
          {message && <p className="text-sm text-muted-foreground sm:col-span-2" role="status">{message}</p>}
          <div className="flex gap-2 sm:col-span-2">
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {editingId ? "Save programme" : "Create programme"}
            </Button>
            {editingId && <Button type="button" variant="outline" onClick={reset}>Cancel</Button>}
          </div>
        </form>
      </section>
    </div>
  );
}
