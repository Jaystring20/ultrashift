import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/layout/Layout";
import { ProgrammeCard } from "@/components/clarity/ProgrammeCard";
import { friendlyError, loadPublicProgrammes, type PublicProgramme } from "@/lib/clarity/admin";

// Public programme listing.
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
            {items?.map((p) => <ProgrammeCard key={p.id} programme={p} />)}
          </div>
        </div>
      </section>
    </Layout>
  );
}
