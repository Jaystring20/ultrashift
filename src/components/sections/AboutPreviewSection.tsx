import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import dotunImage from "@/assets/dotun-oyawoye.jpeg";

const highlights = [
  "People-first, solution-driven approach",
  "Collaborative partnership model",
  "Proven methodologies with measurable outcomes",
  "End-to-end transformation support",
];

export function AboutPreviewSection() {
  return (
    <section className="section-padding relative overflow-hidden">
      {/* Background subtle gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-secondary/30 via-transparent to-brand-blue/5 pointer-events-none" />
      
      <div className="container-wide relative">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Content */}
          <div className="animate-fade-in">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-card text-sm font-medium mb-6 border border-brand-green/20">
              <span className="w-2 h-2 rounded-full bg-brand-green animate-pulse" />
              About <span className="whitespace-nowrap">Ultra Shift</span>
            </div>
            
            <h2 className="mb-6 text-balance">
              Bridging the Gap Between Where You Are and Where You're <span className="text-brand-blue">Destined to Be</span>
            </h2>
            
            <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
              <span className="whitespace-nowrap">Ultra Shift</span> Limited is a business transformation consultancy dedicated to empowering
              organizations and individuals to achieve unparalleled performance through clarity, 
              structured systems, and optimized strategies.
            </p>

            <p className="text-muted-foreground mb-8 leading-relaxed">
              Founded by Dotun Oyewoye (PDot), our approach combines strategic expertise with a 
              deep commitment to understanding each client's unique challenges and aspirations. 
              We don't just offer advice—we partner with you to implement lasting change.
            </p>

            <ul className="space-y-4 mb-10">
              {highlights.map((item, index) => (
                <li 
                  key={item} 
                  className="flex items-center gap-4 animate-fade-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="w-8 h-8 rounded-lg bg-brand-green/10 flex items-center justify-center flex-shrink-0">
                    <CheckCircle2 className="h-5 w-5 text-brand-green" />
                  </div>
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>

            <Button asChild variant="outline" className="group shadow-sm hover:shadow-elegant transition-all duration-300">
              <Link to="/about">
                Learn More About Us
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>

          {/* Visual */}
          <div className="relative animate-fade-in" style={{ animationDelay: "200ms" }}>
            {/* Main image container */}
            <div className="relative aspect-[3/4] rounded-3xl overflow-hidden shadow-elegant">
              <img 
                src={dotunImage} 
                alt="Dotun Oyewoye (PDot) - Founder & CEO of Ultra Shift Limited"
                className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-105"
              />
              
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent" />
              
              {/* Name card overlay */}
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <div className="glass-card-strong backdrop-blur-md rounded-2xl p-5 border border-border/50 bg-background/90">
                  <p className="font-heading font-bold text-xl text-foreground">Dotun Oyewoye</p>
                  <p className="text-muted-foreground text-sm mt-1">Founder & CEO</p>
                </div>
              </div>
            </div>
            
            {/* Decorative brand bars */}
            <div className="absolute -bottom-4 -right-4 flex gap-2 z-10">
              <div className="w-3 h-16 bg-brand-green rounded-full shadow-lg animate-float-slow" />
              <div className="w-3 h-12 bg-brand-blue rounded-full shadow-lg animate-float-slow" style={{ animationDelay: "0.2s" }} />
              <div className="w-3 h-20 bg-brand-red rounded-full shadow-lg animate-float-slow" style={{ animationDelay: "0.4s" }} />
              <div className="w-3 h-14 bg-brand-yellow rounded-full shadow-lg animate-float-slow" style={{ animationDelay: "0.6s" }} />
            </div>

            {/* Floating stat card */}
            <div className="absolute -top-4 -left-4 glass-card backdrop-blur-sm rounded-2xl p-4 border border-border/50 shadow-elegant animate-float-slow z-10">
              <p className="text-3xl font-bold text-brand-blue">100+</p>
              <p className="text-sm text-muted-foreground">Organizations Transformed</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
