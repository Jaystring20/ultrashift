import { Link } from "react-router-dom";
import { ArrowRight, Calendar } from "lucide-react";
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
  return (
    <section
      className={`section-padding ${
        variant === "gradient"
          ? "bg-primary text-primary-foreground"
          : "bg-secondary/50"
      }`}
    >
      <div className="container-wide">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="mb-4">{title}</h2>
          <p
            className={`text-lg mb-8 ${
              variant === "gradient"
                ? "text-primary-foreground/80"
                : "text-muted-foreground"
            }`}
          >
            {description}
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Button
              asChild
              size="lg"
              variant={variant === "gradient" ? "secondary" : "default"}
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
              variant={variant === "gradient" ? "outline" : "outline"}
              className={`group ${
                variant === "gradient"
                  ? "border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10"
                  : ""
              }`}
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
