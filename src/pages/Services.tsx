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
      <section className="section-padding relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 bg-gradient-to-br from-secondary/50 via-transparent to-brand-blue/5 pointer-events-none" />
        <div className="absolute top-20 right-20 w-72 h-72 bg-brand-green/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-60 h-60 bg-brand-blue/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="container-wide relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-card text-sm font-medium mb-6 border border-brand-blue/20 animate-fade-in">
              <span className="w-2 h-2 rounded-full bg-brand-blue animate-pulse" />
              What We Do
            </div>
            <h1 className="mb-6 animate-fade-in" style={{ animationDelay: "100ms" }}>Our Services</h1>
            <p className="text-xl text-muted-foreground leading-relaxed animate-fade-in" style={{ animationDelay: "200ms" }}>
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
      <section className="section-padding relative">
        <div className="absolute inset-0 bg-gradient-to-t from-secondary/20 to-transparent pointer-events-none" />
        
        <div className="container-wide relative">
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
                className="group glass-card border-border/50 hover:shadow-elegant transition-all duration-500 hover:-translate-y-2 animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardHeader className="pb-4">
                  <div className={`w-14 h-14 rounded-2xl bg-${service.color}/10 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500`}>
                    <service.icon className={`h-7 w-7 text-${service.color}`} />
                  </div>
                  <CardTitle className="text-xl group-hover:text-brand-blue transition-colors duration-300">
                    {service.title}
                  </CardTitle>
                  <CardDescription className="text-base leading-relaxed">
                    {service.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button asChild variant="ghost" className="group/btn p-0 h-auto text-brand-blue hover:text-brand-green transition-colors">
                    <Link to={service.href} className="flex items-center gap-2">
                      Learn More
                      <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-2" />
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
