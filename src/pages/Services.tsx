import { Link } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { CTASection } from "@/components/sections/CTASection";
import { PillarsSection } from "@/components/sections/PillarsSection";
import { ArrowRight, Briefcase, BarChart3, HeartPulse, Users, Palette, Cpu, UserCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const services = [
  {
    icon: Briefcase,
    title: "Strategy Advisory",
    description: "Strategic planning and business transformation to navigate complexity and drive sustainable growth.",
    href: "/services/strategy",
    color: "brand-blue",
  },
  {
    icon: BarChart3,
    title: "Operations Advisory",
    description: "Process optimization and operational excellence to maximize efficiency and reduce waste.",
    href: "/services/operations",
    color: "brand-green",
  },
  {
    icon: HeartPulse,
    title: "Health Management Consulting",
    description: "Comprehensive wellness programs and healthcare consulting for organizational health.",
    href: "/services/health",
    color: "brand-red",
  },
  {
    icon: Users,
    title: "Human Resources Advisory",
    description: "HR strategy, talent management, and organizational development for people-first success.",
    href: "/services/hr",
    color: "brand-yellow",
  },
  {
    icon: Palette,
    title: "Branding & Business Development",
    description: "Brand identity creation and growth strategies to differentiate and expand market presence.",
    href: "/services/branding",
    color: "brand-blue",
  },
  {
    icon: Cpu,
    title: "Digital Transformation",
    description: "Technology adoption and digital strategy to modernize operations and enhance capabilities.",
    href: "/services/digital",
    color: "brand-green",
  },
  {
    icon: UserCircle,
    title: "Personal Coaching & Training",
    description: "Executive coaching and personal development for leaders seeking growth and clarity.",
    href: "/services/coaching",
    color: "brand-red",
  },
];

const Services = () => {
  return (
    <Layout>
      {/* Hero */}
      <section className="section-padding bg-secondary/30">
        <div className="container-wide">
          <div className="max-w-3xl">
            <h1 className="mb-6">Our Services</h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Comprehensive transformation solutions designed to bring clarity to complexity, 
              optimize performance, and drive sustainable success across every dimension of 
              your business and life.
            </p>
          </div>
        </div>
      </section>

      {/* 3 Pillars Overview */}
      <PillarsSection />

      {/* All Services Grid */}
      <section className="section-padding">
        <div className="container-wide">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="mb-4">Detailed Service Offerings</h2>
            <p className="text-lg text-muted-foreground">
              Explore our comprehensive range of services designed to address your specific challenges
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <Card
                key={service.href}
                className="group border-border/50 bg-card/70 backdrop-blur-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <CardHeader>
                  <div className={`w-12 h-12 rounded-xl bg-${service.color}/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                    <service.icon className={`h-6 w-6 text-${service.color}`} />
                  </div>
                  <CardTitle className="text-lg">{service.title}</CardTitle>
                  <CardDescription>{service.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild variant="ghost" className="group/btn p-0 h-auto">
                    <Link to={service.href} className="flex items-center gap-2">
                      Learn More
                      <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTASection
        title="Not Sure Which Service You Need?"
        description="Book a complimentary discovery call and let us help you identify the right solutions for your challenges."
        variant="gradient"
      />
    </Layout>
  );
};

export default Services;
