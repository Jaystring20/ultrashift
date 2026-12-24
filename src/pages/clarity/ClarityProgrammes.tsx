import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  friendlyError,
  loadPublicProgrammes,
  programmeImageUrl,
  type PublicProgramme,
} from "@/lib/clarity/admin";
import { naira } from "@/lib/clarity/settings";

const dateText = (iso: string) =>
  new Date(iso).toLocaleDateString("en-NG", { dateStyle: "long" });

// Public programme listing. Shows the full fee crossed out beside the price a code gives,
// when the admin has advertised one. Urgency lines appear only when the admin has set them.
export default function ClarityProgrammes() {
  const [items, setItems] = useState<PublicProgramme[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPublicProgrammes()
      .then(setItems)
      .catch((e) => setError(friendlyError(e)));
  }, []);

  return (
    <Layout>
      <Helmet>
        <title>Clarity Lab programmes | Ultrashift</title>
        <meta name="description" content="Clarity Lab programmes and how to join." />
      </Helmet>

      <section className="section-padding">
        <div className="container-narrow space-y-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary mb-2">Clarity Lab</p>
            <h1 className="mb-2">Programmes</h1>
            <p className="text-muted-foreground">Choose a programme, then register to get your payment details.</p>
          </div>

          {error && <p className="text-destructive" role="alert">{error}</p>}
          {!error && items === null && <p className="text-sm text-muted-foreground">Loading programmes…</p>}
          {items && items.length === 0 && <p className="text-muted-foreground">No programmes are open for registration yet.</p>}

          <div className="grid gap-6 md:grid-cols-2">
            {items?.map((p) => {
              const image = programmeImageUrl(p.image_path);
              const offer = p.code_price != null && p.code_price < p.price;
              const shownPrice = offer ? p.code_price! : p.price;
              const fullFee = Math.max(p.full_fee, p.price);
              return (
                <Card key={p.id} className="overflow-hidden">
                  {image && <img src={image} alt="" className="block h-auto w-full" loading="lazy" />}
                  <CardContent className="p-6 space-y-3">
                    <h2 className="text-xl font-semibold">{p.name}</h2>
                    {p.starts_on && <p className="text-sm text-muted-foreground">Starts {dateText(p.starts_on)}</p>}
                    {p.description && <p className="text-sm">{p.description}</p>}

                    <div className="space-y-1">
                      {fullFee > shownPrice && (
                        <p className="text-muted-foreground">
                          <span className="line-through">{naira(fullFee)}</span>
                        </p>
                      )}
                      <p className="text-2xl font-bold">{naira(shownPrice)}</p>
                      {offer && <p className="text-sm">with a valid discount code</p>}
                    </div>

                    {offer && p.ends_on && <p className="text-sm font-medium">Code ends {dateText(p.ends_on)}</p>}
                    {offer && p.places_left != null && (
                      <p className="text-sm font-medium">
                        {p.places_left === 1 ? "1 place left at this price" : `${p.places_left} places left at this price`}
                      </p>
                    )}

                    <Button asChild className="w-full">
                      <Link to={`/clarity-lab/register?programme=${encodeURIComponent(p.id)}`}>Register</Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>
    </Layout>
  );
}
