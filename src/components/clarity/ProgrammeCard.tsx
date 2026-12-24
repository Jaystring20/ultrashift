import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { programmeImageUrl, type PublicProgramme } from "@/lib/clarity/admin";
import { naira } from "@/lib/clarity/settings";

const dateText = (iso: string) =>
  new Date(iso).toLocaleDateString("en-NG", { dateStyle: "long" });

// One published programme. Shows the full fee crossed out beside the price a code gives,
// when the admin has advertised one. Urgency lines appear only when the admin has set them.
export function ProgrammeCard({ programme: p }: { programme: PublicProgramme }) {
  const image = programmeImageUrl(p.image_path);
  const offer = p.code_price != null && p.code_price < p.price;
  const shownPrice = offer ? p.code_price! : p.price;
  const fullFee = Math.max(p.full_fee, p.price);
  return (
    <Card className="overflow-hidden text-left">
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
}
