import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CTASectionProps {
  title?: string;
  description?: string;
  primaryText?: string;
  primaryHref?: string;
  secondaryText?: string;
  secondaryHref?: string;
  variant?: "default" | "gradient";
}

export function CTASection({
  title = "Ready to Transform Your Business?",
  description = "Book a complimentary discovery call to discuss your challenges and explore how Ultra Shift can help you achieve clarity and elevate performance.",
  primaryText = "Book Discovery Call",
  primaryHref = "/contact",
  secondaryText = "Explore Services",
  secondaryHref = "/services",
  variant = "default",
}: CTASectionProps) {
  if (variant === "gradient") {
    return (
      <section className="section-padding relative overflow-hidden bg-primary">
        {/* Animated background orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-blue/20 rounded-full blur-[100px] animate-float-slow" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-brand-green/20 rounded-full blur-[100px] animate-float-slow animate-delay-400" />
        </div>

        {/* Noise texture */}
        <div className="absolute inset-0 noise-overlay" />

        <div className="container-wide relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-foreground/10 backdrop-blur-sm border border-primary-foreground/20 mb-8">
              <Sparkles className="h-4 w-4 text-brand-yellow" />
              <span className="text-sm font-medium text-primary-foreground/90">Let's Get Started</span>
            </div>

            <h2 className="mb-4 text-primary-foreground">{title}</h2>
            <p className="text-lg mb-10 text-primary-foreground/70 leading-relaxed">
              {description}
            </p>

            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button
                asChild
                size="lg"
                variant="secondary"
                className="group"
              >
                <Link to={primaryHref}>
                  <Calendar className="mr-2 h-4 w-4" />
                  {primaryText}
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="group border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 hover:border-primary-foreground/50"
              >
                <Link to={secondaryHref}>
                  {secondaryText}
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section-padding relative overflow-hidden">
      {/* Background gradient mesh */}
      <div className="absolute inset-0 gradient-mesh opacity-50" />
      
      {/* Decorative elements */}
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-64 h-64 bg-brand-blue/10 rounded-full blur-[80px]" />
      <div className="absolute top-1/2 right-0 -translate-y-1/2 w-64 h-64 bg-brand-green/10 rounded-full blur-[80px]" />

      <div className="container-wide relative z-10">
        <div className="glass-panel rounded-3xl p-10 md:p-16 max-w-4xl mx-auto text-center relative overflow-hidden">
          {/* Accent bar top */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-green via-brand-blue to-brand-yellow" />
          
          <h2 className="mb-4">{title}</h2>
          <p className="text-lg mb-10 text-muted-foreground max-w-2xl mx-auto">
            {description}
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button asChild size="lg" className="group">
              <Link to={primaryHref}>
                <Calendar className="mr-2 h-4 w-4" />
                {primaryText}
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="group glass-card border-border/50">
              <Link to={secondaryHref}>
                {secondaryText}
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}