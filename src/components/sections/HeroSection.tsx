import { Link } from "react-router-dom";
import { ArrowRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative min-h-[90vh] flex items-center overflow-hidden">
      {/* Background geometric shapes */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-64 h-64 bg-brand-green/10 rounded-full blur-3xl animate-float" />
        <div className="absolute top-40 right-20 w-96 h-96 bg-brand-blue/10 rounded-full blur-3xl animate-float" style={{ animationDelay: "1s" }} />
        <div className="absolute bottom-20 left-1/3 w-72 h-72 bg-brand-yellow/10 rounded-full blur-3xl animate-float" style={{ animationDelay: "2s" }} />
        <div className="absolute bottom-40 right-10 w-48 h-48 bg-brand-red/10 rounded-full blur-3xl animate-float" style={{ animationDelay: "3s" }} />
      </div>

      {/* Geometric accent shapes */}
      <div className="absolute top-32 right-[10%] w-4 h-32 bg-brand-green/60 rounded-full hidden lg:block" />
      <div className="absolute top-48 right-[8%] w-4 h-24 bg-brand-blue/60 rounded-full hidden lg:block" />
      <div className="absolute top-64 right-[12%] w-4 h-20 bg-brand-red/60 rounded-full hidden lg:block" />
      <div className="absolute top-56 right-[6%] w-4 h-16 bg-brand-yellow/60 rounded-full hidden lg:block" />

      <div className="container-wide relative z-10">
        <div className="max-w-4xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/80 backdrop-blur-sm border border-border/50 mb-8 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-brand-green animate-pulse-soft" />
            <span className="text-sm font-medium text-muted-foreground">
              Business Transformation Consultancy
            </span>
          </div>

          {/* Headline */}
          <h1 className="mb-6 animate-fade-in" style={{ animationDelay: "0.1s" }}>
            <span className="block">Shift to Clarity.</span>
            <span className="block text-gradient-brand">Elevate Performance.</span>
          </h1>

          {/* Subheadline */}
          <p
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10 leading-relaxed animate-fade-in"
            style={{ animationDelay: "0.2s" }}
          >
            Your partner for End-to-End Management, Operations, and Life Transformation. 
            We bridge the gap between where you are and where you are destined to be.
          </p>

          {/* CTAs */}
          <div
            className="flex flex-col sm:flex-row gap-4 animate-fade-in"
            style={{ animationDelay: "0.3s" }}
          >
            <Button asChild size="lg" className="group">
              <Link to="/services">
                Explore Our Services
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="group">
              <Link to="/contact">
                <Play className="mr-2 h-4 w-4" />
                Book a Discovery Call
              </Link>
            </Button>
          </div>

          {/* Trust indicators */}
          <div
            className="mt-16 pt-8 border-t border-border/50 animate-fade-in"
            style={{ animationDelay: "0.4s" }}
          >
            <p className="text-sm text-muted-foreground mb-4">Trusted by forward-thinking organizations</p>
            <div className="flex flex-wrap items-center gap-8 opacity-60">
              <span className="font-semibold text-lg">Corporations</span>
              <span className="font-semibold text-lg">SMEs</span>
              <span className="font-semibold text-lg">Government Agencies</span>
              <span className="font-semibold text-lg">Individuals</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
