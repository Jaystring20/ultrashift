import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-background">
      {/* Subtle grid pattern */}
      <div className="absolute inset-0 opacity-[0.03]" 
        style={{
          backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px),
                           linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }}
      />

      {/* Gradient orbs - subtle and elegant */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-gradient-radial from-brand-blue/8 via-transparent to-transparent rounded-full" />
        <div className="absolute bottom-[-30%] left-[-10%] w-[600px] h-[600px] bg-gradient-radial from-brand-green/6 via-transparent to-transparent rounded-full" />
      </div>

      {/* Floating accent line */}
      <div className="absolute top-1/4 right-0 w-px h-32 bg-gradient-to-b from-transparent via-brand-blue/30 to-transparent hidden lg:block" />
      <div className="absolute bottom-1/3 left-0 w-px h-48 bg-gradient-to-b from-transparent via-brand-green/30 to-transparent hidden lg:block" />

      {/* Horizontal accent */}
      <div className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border/50 to-transparent" />

      {/* Main content */}
      <div className="container-wide relative z-10">
        <div className="max-w-5xl">
          {/* Eyebrow */}
          <div className="flex items-center gap-3 mb-8 opacity-0 animate-fade-in">
            <div className="flex gap-1">
              <div className="w-2 h-2 rounded-full bg-brand-green" />
              <div className="w-2 h-2 rounded-full bg-brand-blue" />
              <div className="w-2 h-2 rounded-full bg-brand-red" />
              <div className="w-2 h-2 rounded-full bg-brand-yellow" />
            </div>
            <div className="h-px w-12 bg-border" />
            <span className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
              Business Transformation
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-tight mb-8">
            <span className="block opacity-0 animate-fade-in animate-delay-100">
              Shift to Clarity.
            </span>
            <span className="block mt-2 opacity-0 animate-blur-in animate-delay-200">
              <span className="relative">
                Elevate
                <span className="absolute -bottom-2 left-0 right-0 h-3 bg-brand-blue/20 -z-10 skew-x-[-12deg]" />
              </span>
              {" "}Performance.
            </span>
          </h1>

          {/* Subheadline */}
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-12 leading-relaxed opacity-0 animate-fade-in animate-delay-300">
            Your partner for End-to-End Management, Operations, and Life Transformation. 
            We bridge the gap between where you are and where you are destined to be.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 mb-16 opacity-0 animate-fade-in animate-delay-400">
            <Button asChild size="lg" className="group h-14 px-8 text-base">
              <Link to="/services">
                Explore Services
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-14 px-8 text-base border-border/60 hover:bg-secondary/50">
              <Link to="/contact">
                Book a Discovery Call
              </Link>
            </Button>
          </div>

          {/* Stats row */}
          <div className="flex flex-wrap gap-12 pt-8 border-t border-border/40 opacity-0 animate-fade-in animate-delay-500">
            {[
              { value: "100+", label: "Organizations Transformed" },
              { value: "12+", label: "Years Experience" },
              { value: "3", label: "Core Pillars" },
            ].map((stat, index) => (
              <div 
                key={stat.label} 
                className="opacity-0 animate-fade-in"
                style={{ animationDelay: `${600 + index * 100}ms` }}
              >
                <div className="text-3xl md:text-4xl font-bold tracking-tight">{stat.value}</div>
                <div className="text-sm text-muted-foreground mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 opacity-0 animate-fade-in animate-delay-600">
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <span className="text-xs uppercase tracking-widest">Scroll</span>
          <ChevronDown className="h-4 w-4 animate-bounce-subtle" />
        </div>
      </div>

      {/* Corner accents */}
      <div className="absolute top-8 right-8 w-16 h-16 border-t border-r border-border/30 hidden lg:block" />
      <div className="absolute bottom-8 left-8 w-16 h-16 border-b border-l border-border/30 hidden lg:block" />
    </section>
  );
}
