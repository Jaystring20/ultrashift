import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Users, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function FeaturedProgramSection() {
  return (
    <section className="section-padding">
      <div className="container-wide">
        <Card className="overflow-hidden border-border/50 bg-gradient-to-br from-primary/5 via-transparent to-brand-blue/5">
          <CardContent className="p-0">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Content */}
              <div className="p-8 lg:p-12 flex flex-col justify-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-yellow/10 text-brand-yellow text-sm font-medium mb-6 w-fit">
                  <Sparkles className="h-4 w-4" />
                  Featured Program
                </div>

                <h2 className="text-3xl md:text-4xl font-bold mb-4">
                  2026 Group Coaching Experience
                </h2>

                <p className="text-lg text-muted-foreground mb-6">
                  A 12-week transformational journey designed to help you achieve clarity, 
                  alignment, and acceleration for your best year yet.
                </p>

                <div className="flex flex-wrap gap-6 mb-8">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-brand-green" />
                    <span>Starts January 20, 2026</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-brand-blue" />
                    <span>Limited Spots Available</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Button asChild size="lg" className="group">
                    <Link to="/2026-coaching">
                      Learn More
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link to="/2026-coaching#register">
                      Secure Your Spot
                    </Link>
                  </Button>
                </div>
              </div>

              {/* Visual */}
              <div className="relative h-64 lg:h-auto bg-gradient-to-br from-brand-green/20 via-brand-blue/20 to-brand-yellow/20 flex items-center justify-center">
                <div className="text-center p-8">
                  <div className="text-6xl font-bold mb-2">2026</div>
                  <div className="text-xl font-semibold text-muted-foreground">
                    Clarity • Alignment • Acceleration
                  </div>
                </div>
                
                {/* Decorative elements */}
                <div className="absolute top-8 left-8 w-4 h-20 bg-brand-green/60 rounded-full" />
                <div className="absolute top-16 left-16 w-4 h-16 bg-brand-blue/60 rounded-full" />
                <div className="absolute bottom-8 right-8 w-4 h-20 bg-brand-red/60 rounded-full" />
                <div className="absolute bottom-16 right-16 w-4 h-16 bg-brand-yellow/60 rounded-full" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
