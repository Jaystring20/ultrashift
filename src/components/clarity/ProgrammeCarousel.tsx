import { useEffect, useState } from "react";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from "@/components/ui/carousel";
import { ProgrammeCard } from "@/components/clarity/ProgrammeCard";
import type { PublicProgramme } from "@/lib/clarity/admin";

// Published programmes on the Clarity Lab page. One programme is shown on its own; more than
// one become a carousel: swipe, arrow buttons or the keyboard arrows, with a counter.
export function ProgrammeCarousel({ programmes }: { programmes: PublicProgramme[] }) {
  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!api) return;
    const update = () => setIndex(api.selectedScrollSnap());
    update();
    api.on("select", update);
    return () => {
      api.off("select", update);
    };
  }, [api]);

  if (programmes.length === 1) {
    return <ProgrammeCard programme={programmes[0]} />;
  }

  return (
    <div className="mb-8">
      <p className="mb-3 text-sm font-medium text-muted-foreground" aria-live="polite">
        Programme {index + 1} of {programmes.length}. Swipe or use the arrows to see more.
      </p>
      <Carousel
        setApi={setApi}
        opts={{ align: "start", loop: false }}
        role="region"
        aria-roledescription="carousel"
        aria-label="Clarity Lab programmes"
        tabIndex={0}
      >
        <CarouselContent className="-ml-4">
          {programmes.map((p) => (
            <CarouselItem key={p.id} className="pl-4 basis-full md:basis-1/2">
              <ProgrammeCard programme={p} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="mt-4 flex items-center justify-center gap-3">
          <CarouselPrevious aria-label="Previous programme" className="static translate-y-0" />
          <CarouselNext aria-label="Next programme" className="static translate-y-0" />
        </div>
      </Carousel>
    </div>
  );
}
