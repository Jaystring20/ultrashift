import { Link } from "react-router-dom";
import { Building2, UserCircle, Heart, ArrowRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const pillars = [
  {
    icon: Building2,
    title: "Consulting & Corporate Training",
    description: "Strategy Advisory, HR Management, Digital Transformation, Operations Excellence",
    target: "SMEs to Government Agencies",
    color: "brand-blue",
    href: "/services",
    services: ["Strategy Advisory", "Operations Advisory", "Digital Transformation", "HR Management"],
  },
  {
    icon: UserCircle,
    title: "Professional Coaching",
    description: "Executive & Personal Coaching, Goal-setting workshops, Leadership development",
    target: "Leaders and professionals seeking growth",
    color: "brand-green",
    href: "/services/coaching",
    services: ["Executive Coaching", "Personal Development", "Leadership Training", "Goal Setting"],
  },
  {
    icon: Heart,
    title: "Marriage Counselling",
    description: "Relationship guidance, conflict resolution, building lasting family foundations",
    target: "Couples building lasting homes",
    color: "brand-red",
    href: "/contact",
    services: ["Relationship Guidance", "Conflict Resolution", "Family Foundation", "Pre-marital Counselling"],
  },
];

export function PillarsSection() {
  return (
    <section className="section-padding bg-secondary/30">
      <div className="container-wide">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="mb-4">The 3 Core Pillars</h2>
          <p className="text-lg text-muted-foreground">
            Comprehensive transformation across business, personal, and relationship dimensions
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {pillars.map((pillar, index) => (
            <Card
              key={pillar.title}
              className="group relative overflow-hidden border-border/50 bg-card/70 backdrop-blur-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-1"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Color accent bar */}
              <div className={`absolute top-0 left-0 right-0 h-1 bg-${pillar.color}`} />
              
              <CardHeader className="pb-4">
                <div className={`w-14 h-14 rounded-xl bg-${pillar.color}/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                  <pillar.icon className={`h-7 w-7 text-${pillar.color}`} />
                </div>
                <CardTitle className="text-xl">{pillar.title}</CardTitle>
                <CardDescription className="text-base">{pillar.description}</CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Services list */}
                <ul className="space-y-2">
                  {pillar.services.map((service) => (
                    <li key={service} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <div className={`w-1.5 h-1.5 rounded-full bg-${pillar.color}`} />
                      {service}
                    </li>
                  ))}
                </ul>

                {/* Target audience */}
                <div className="pt-4 border-t border-border/50">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                    Who it's for
                  </p>
                  <p className="text-sm font-medium">{pillar.target}</p>
                </div>

                {/* CTA */}
                <Button asChild variant="ghost" className="w-full group/btn">
                  <Link to={pillar.href}>
                    Learn More
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
