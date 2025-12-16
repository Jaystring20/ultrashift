import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Users, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import coachingFlier from "@/assets/2026-coaching-flier.jpg";
import { useState, useEffect } from "react";

export function FeaturedProgramSection() {
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const targetDate = new Date("2026-01-20T09:00:00").getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance > 0) {
        setCountdown({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000),
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="section-padding relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-brand-blue/5 via-transparent to-brand-yellow/5 pointer-events-none" />
      
      <div className="container-wide relative">
        <Card className="overflow-hidden border-0 shadow-elegant bg-background/50 backdrop-blur-sm">
          <CardContent className="p-0">
            <div className="grid lg:grid-cols-2 gap-0">
              {/* Content */}
              <div className="p-8 md:p-10 lg:p-14 flex flex-col justify-center order-2 lg:order-1">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-sm font-semibold mb-8 w-fit border border-brand-yellow/30">
                  <Sparkles className="h-4 w-4 text-brand-yellow" />
                  <span className="bg-gradient-to-r from-brand-yellow to-brand-red bg-clip-text text-transparent">
                    Featured Program
                  </span>
                </div>

                <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 leading-tight">
                  2026 Group<br />
                  <span className="bg-gradient-to-r from-brand-blue to-brand-green bg-clip-text text-transparent">
                    Coaching Experience
                  </span>
                </h2>

                <p className="text-lg text-muted-foreground mb-8 leading-relaxed max-w-lg">
                  A 12-week transformational journey designed to help you achieve clarity, 
                  alignment, and acceleration for your best year yet.
                </p>

                <div className="flex flex-wrap gap-6 mb-10">
                  <div className="flex items-center gap-3 glass-card px-4 py-2.5 rounded-xl border border-border/50">
                    <div className="w-8 h-8 rounded-lg bg-brand-green/10 flex items-center justify-center">
                      <Calendar className="h-4 w-4 text-brand-green" />
                    </div>
                    <span className="text-sm font-medium">Starts January 20, 2026</span>
                  </div>
                  <div className="flex items-center gap-3 glass-card px-4 py-2.5 rounded-xl border border-border/50">
                    <div className="w-8 h-8 rounded-lg bg-brand-blue/10 flex items-center justify-center">
                      <Users className="h-4 w-4 text-brand-blue" />
                    </div>
                    <span className="text-sm font-medium">Limited Spots Available</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Button asChild size="lg" className="group shadow-elegant hover:shadow-brand transition-all duration-300">
                    <Link to="/2026-coaching">
                      Learn More
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg" className="hover:bg-secondary/50 transition-all duration-300">
                    <Link to="/2026-coaching#register">
                      Secure Your Spot
                    </Link>
                  </Button>
                </div>
              </div>

              {/* Visual - Flier Image */}
              <div className="relative flex items-center justify-center bg-secondary/30 p-4 md:p-6 order-1 lg:order-2">
                <img 
                  src={coachingFlier} 
                  alt="2026 Group Coaching Experience - A 12-Week Transformational Journey"
                  className="w-full h-auto max-h-[500px] md:max-h-[600px] object-contain rounded-lg shadow-elegant transition-transform duration-700 hover:scale-[1.02]"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bold Countdown Timer */}
        <div className="mt-10 text-center">
          <p className="text-lg font-semibold text-muted-foreground mb-4 uppercase tracking-wider">Program Starts In</p>
          <div className="flex justify-center gap-4 md:gap-8">
            {[
              { value: countdown.days, label: "Days" },
              { value: countdown.hours, label: "Hours" },
              { value: countdown.minutes, label: "Minutes" },
              { value: countdown.seconds, label: "Seconds" },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center">
                <div className="w-16 h-16 md:w-24 md:h-24 rounded-xl bg-gradient-to-br from-brand-blue to-brand-green flex items-center justify-center shadow-elegant">
                  <span className="text-2xl md:text-4xl font-bold text-white">{item.value}</span>
                </div>
                <span className="mt-2 text-xs md:text-sm font-medium text-muted-foreground uppercase tracking-wide">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
