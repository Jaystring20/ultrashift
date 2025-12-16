import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const highlights = [
  "People-first, solution-driven approach",
  "Collaborative partnership model",
  "Proven methodologies with measurable outcomes",
  "End-to-end transformation support",
];

export function AboutPreviewSection() {
  return (
    <section className="section-padding">
      <div className="container-wide">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Content */}
          <div>
            <h2 className="mb-6">
              Bridging the Gap Between Where You Are and Where You're Destined to Be
            </h2>
            
            <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
              Ultra Shift Limited is a business transformation consultancy dedicated to empowering 
              organizations and individuals to achieve unparalleled performance through clarity, 
              structured systems, and optimized strategies.
            </p>

            <p className="text-muted-foreground mb-8 leading-relaxed">
              Founded by Dotun Oyewoye (PDot), our approach combines strategic expertise with a 
              deep commitment to understanding each client's unique challenges and aspirations. 
              We don't just offer advice—we partner with you to implement lasting change.
            </p>

            <ul className="space-y-3 mb-8">
              {highlights.map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-brand-green flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <Button asChild variant="outline" className="group">
              <Link to="/about">
                Learn More About Us
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>

          {/* Visual */}
          <div className="relative">
            <div className="aspect-square rounded-2xl bg-gradient-to-br from-secondary via-secondary/50 to-transparent overflow-hidden">
              {/* Placeholder for founder image */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center p-8">
                  <div className="w-32 h-32 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <span className="text-4xl font-bold text-primary">PDot</span>
                  </div>
                  <p className="font-semibold text-lg">Dotun Oyewoye</p>
                  <p className="text-muted-foreground">Founder & CEO</p>
                </div>
              </div>

              {/* Decorative bars */}
              <div className="absolute bottom-8 left-8 flex gap-2">
                <div className="w-3 h-16 bg-brand-green rounded-full" />
                <div className="w-3 h-12 bg-brand-blue rounded-full" />
                <div className="w-3 h-20 bg-brand-red rounded-full" />
                <div className="w-3 h-14 bg-brand-yellow rounded-full" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
