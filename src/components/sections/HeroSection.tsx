import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

export function HeroSection() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-background">
      {/* Subtle grid pattern - parallax */}
      <div 
        className="absolute inset-0 opacity-[0.03]" 
        style={{
          backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px),
                           linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
          transform: `translateY(${scrollY * 0.1}px)`,
        }}
      />

      {/* Gradient orbs - parallax with different speeds */}
      <div className="absolute inset-0 overflow-hidden">
        <div 
          className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-gradient-radial from-brand-blue/8 via-transparent to-transparent rounded-full transition-transform duration-100"
          style={{ transform: `translateY(${scrollY * 0.25}px) translateX(${scrollY * -0.05}px)` }}
        />
        <div 
          className="absolute bottom-[-30%] left-[-10%] w-[600px] h-[600px] bg-gradient-radial from-brand-green/6 via-transparent to-transparent rounded-full transition-transform duration-100"
          style={{ transform: `translateY(${scrollY * 0.15}px) translateX(${scrollY * 0.03}px)` }}
        />
        <div 
          className="absolute top-[40%] left-[60%] w-[400px] h-[400px] bg-gradient-radial from-brand-yellow/5 via-transparent to-transparent rounded-full transition-transform duration-100"
          style={{ transform: `translateY(${scrollY * 0.35}px)` }}
        />
      </div>

      {/* Floating accent lines - parallax */}
      <div 
        className="absolute top-1/4 right-0 w-px h-32 bg-gradient-to-b from-transparent via-brand-blue/30 to-transparent hidden lg:block transition-transform duration-100"
        style={{ transform: `translateY(${scrollY * 0.2}px)` }}
      />
      <div 
        className="absolute bottom-1/3 left-0 w-px h-48 bg-gradient-to-b from-transparent via-brand-green/30 to-transparent hidden lg:block transition-transform duration-100"
        style={{ transform: `translateY(${scrollY * 0.3}px)` }}
      />

      {/* Horizontal accent - subtle parallax */}
      <div 
        className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border/50 to-transparent"
        style={{ transform: `translateY(${scrollY * 0.05}px)` }}
      />

      {/* Main content - slower parallax for depth */}
      <div 
        className="container-wide relative z-10 transition-transform duration-100"
        style={{ transform: `translateY(${scrollY * -0.08}px)` }}
      >
        <div className="max-w-5xl">
          {/* Eyebrow */}
          <div className="flex items-center gap-3 mb-8 opacity-0 animate-fade-in">
            <div className="flex gap-1">
              <div className="w-2 h-2 rounded-full bg-brand-green animate-pulse-soft" />
              <div className="w-2 h-2 rounded-full bg-brand-blue animate-pulse-soft" style={{ animationDelay: "0.2s" }} />
              <div className="w-2 h-2 rounded-full bg-brand-red animate-pulse-soft" style={{ animationDelay: "0.4s" }} />
              <div className="w-2 h-2 rounded-full bg-brand-yellow animate-pulse-soft" style={{ animationDelay: "0.6s" }} />
            </div>
            <div className="h-px w-12 bg-border" />
            <span className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
              Business Transformation
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-tight mb-8">
            <span className="block opacity-0 animate-fade-in animate-delay-100">
              Shift to{" "}
              <span className="relative inline-block group cursor-pointer">
                <span className="relative z-10 text-brand-blue transition-all duration-300 group-hover:text-brand-green">
                  Clarity
                </span>
                <span className="absolute -bottom-1 left-0 right-0 h-3 bg-brand-blue/20 -z-10 skew-x-[-12deg] transition-all duration-300 group-hover:bg-brand-green/30 group-hover:h-4 group-hover:-bottom-2" />
              </span>
              .
            </span>
            <span className="block mt-2 opacity-0 animate-blur-in animate-delay-200">
              <span className="relative inline-block group cursor-pointer">
                <span className="relative z-10 text-brand-green transition-all duration-300 group-hover:text-brand-blue">
                  Elevate
                </span>
                <span className="absolute -bottom-1 left-0 right-0 h-3 bg-brand-green/20 -z-10 skew-x-[-12deg] transition-all duration-300 group-hover:bg-brand-blue/30 group-hover:h-4 group-hover:-bottom-2" />
              </span>
              {" "}
              <span className="relative inline-block group cursor-pointer">
                <span className="relative z-10 text-brand-yellow transition-all duration-300 group-hover:text-brand-red">
                  Performance
                </span>
                <span className="absolute -bottom-1 left-0 right-0 h-3 bg-brand-yellow/20 -z-10 skew-x-[-12deg] transition-all duration-300 group-hover:bg-brand-red/30 group-hover:h-4 group-hover:-bottom-2" />
              </span>
              .
            </span>
          </h1>

          {/* Subheadline */}
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-12 leading-relaxed opacity-0 animate-fade-in animate-delay-300">
            Your partner for{" "}
            <span className="text-foreground font-medium hover:text-brand-blue transition-colors duration-300 cursor-default">
              End-to-End Management
            </span>
            ,{" "}
            <span className="text-foreground font-medium hover:text-brand-green transition-colors duration-300 cursor-default">
              Operations
            </span>
            , and{" "}
            <span className="text-foreground font-medium hover:text-brand-yellow transition-colors duration-300 cursor-default">
              Life Transformation
            </span>
            . We bridge the gap between where you are and where you are destined to be.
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
              { value: "100+", label: "Organizations Transformed", color: "brand-green" },
              { value: "12+", label: "Years Experience", color: "brand-blue" },
              { value: "3", label: "Core Pillars", color: "brand-yellow" },
            ].map((stat, index) => (
              <div 
                key={stat.label} 
                className="group cursor-default opacity-0 animate-fade-in"
                style={{ animationDelay: `${600 + index * 100}ms` }}
              >
                <div className={`text-3xl md:text-4xl font-bold tracking-tight transition-colors duration-300 group-hover:text-${stat.color}`}>
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground mt-1 transition-colors duration-300 group-hover:text-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scroll indicator - fades out on scroll */}
      <div 
        className="absolute bottom-8 left-1/2 -translate-x-1/2 opacity-0 animate-fade-in animate-delay-600 transition-opacity duration-300"
        style={{ opacity: Math.max(0, 1 - scrollY / 200) }}
      >
        <div className="flex flex-col items-center gap-2 text-muted-foreground">
          <span className="text-xs uppercase tracking-widest">Scroll</span>
          <ChevronDown className="h-4 w-4 animate-bounce-subtle" />
        </div>
      </div>

      {/* Corner accents - parallax */}
      <div 
        className="absolute top-8 right-8 w-16 h-16 border-t border-r border-border/30 hidden lg:block transition-transform duration-100"
        style={{ transform: `translate(${scrollY * 0.02}px, ${scrollY * 0.05}px)` }}
      />
      <div 
        className="absolute bottom-8 left-8 w-16 h-16 border-b border-l border-border/30 hidden lg:block transition-transform duration-100"
        style={{ transform: `translate(${scrollY * -0.02}px, ${scrollY * 0.1}px)` }}
      />
    </section>
  );
}
