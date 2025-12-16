import { Link } from "react-router-dom";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative min-h-[95vh] flex items-center overflow-hidden">
      {/* Gradient mesh background */}
      <div className="absolute inset-0 gradient-mesh" />
      
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-[10%] left-[5%] w-[500px] h-[500px] bg-brand-green/15 rounded-full blur-[100px] animate-float-slow" />
        <div className="absolute top-[20%] right-[10%] w-[600px] h-[600px] bg-brand-blue/15 rounded-full blur-[120px] animate-float-slow animate-delay-400" />
        <div className="absolute bottom-[10%] left-[30%] w-[400px] h-[400px] bg-brand-yellow/10 rounded-full blur-[80px] animate-float-slow animate-delay-600" />
        <div className="absolute bottom-[20%] right-[5%] w-[300px] h-[300px] bg-brand-red/10 rounded-full blur-[60px] animate-float-slow animate-delay-800" />
      </div>

      {/* Geometric accent shapes */}
      <div className="absolute top-[15%] right-[8%] hidden lg:flex gap-3 brand-bars">
        <div className="h-28 animate-float" style={{ animationDelay: "0s" }} />
        <div className="h-20 animate-float" style={{ animationDelay: "0.5s" }} />
        <div className="h-32 animate-float" style={{ animationDelay: "1s" }} />
        <div className="h-16 animate-float" style={{ animationDelay: "1.5s" }} />
      </div>

      {/* Floating glass card decoration */}
      <div className="absolute top-[35%] right-[12%] hidden xl:block">
        <div className="glass-card rounded-2xl p-6 animate-float" style={{ animationDelay: "2s" }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brand-green/20 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-brand-green" />
            </div>
            <div>
              <p className="text-sm font-semibold">100+ Organizations</p>
              <p className="text-xs text-muted-foreground">Transformed</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="container-wide relative z-10">
        <div className="max-w-4xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-8 opacity-0 animate-fade-in">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-green opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-green"></span>
            </span>
            <span className="text-sm font-medium text-muted-foreground">
              Business Transformation Consultancy
            </span>
          </div>

          {/* Headline */}
          <h1 className="mb-6 opacity-0 animate-fade-in animate-delay-100">
            <span className="block mb-2">Shift to Clarity.</span>
            <span className="block text-gradient-animated">Elevate Performance.</span>
          </h1>

          {/* Subheadline */}
          <p
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10 leading-relaxed opacity-0 animate-fade-in animate-delay-200"
          >
            Your partner for End-to-End Management, Operations, and Life Transformation. 
            We bridge the gap between where you are and where you are destined to be.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 opacity-0 animate-fade-in animate-delay-300">
            <Button asChild size="lg" className="group relative overflow-hidden">
              <Link to="/services">
                <span className="relative z-10 flex items-center">
                  Explore Our Services
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="group glass-card border-border/50 hover:bg-background/50">
              <Link to="/contact">
                <Play className="mr-2 h-4 w-4 transition-transform group-hover:scale-110" />
                Book a Discovery Call
              </Link>
            </Button>
          </div>

          {/* Trust indicators */}
          <div className="mt-16 pt-8 border-t border-border/30 opacity-0 animate-fade-in animate-delay-400">
            <p className="text-sm text-muted-foreground mb-6">Trusted by forward-thinking organizations</p>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              {["Corporations", "SMEs", "Government Agencies", "Individuals"].map((item, index) => (
                <div 
                  key={item} 
                  className="flex items-center gap-2 opacity-0 animate-fade-in"
                  style={{ animationDelay: `${500 + index * 100}ms` }}
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-blue" />
                  <span className="font-medium text-foreground/80">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom gradient fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </section>
  );
}