import { Layout } from "@/components/layout/Layout";
import { CTASection } from "@/components/sections/CTASection";
import { ValuesSection } from "@/components/sections/ValuesSection";
import { CheckCircle2, Target, Eye, Award } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import dotunImage from "@/assets/dotun-oyawoye.jpeg";

const milestones = [
  "15+ years of corporate and coaching experience",
  "100+ organizations transformed",
  "500+ individuals coached to success",
  "Government and private sector expertise",
];

const About = () => {
  return (
    <Layout>
      {/* Hero */}
      <section className="section-padding bg-secondary/30">
        <div className="container-wide">
          <div className="max-w-3xl">
            <h1 className="mb-6">About Ultra Shift Limited</h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              A business transformation consultancy dedicated to empowering organizations and 
              individuals to achieve unparalleled performance through clarity, structured systems, 
              and optimized strategies.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="section-padding">
        <div className="container-wide">
          <div className="grid md:grid-cols-2 gap-8">
            <Card className="border-border/50 bg-card/70 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="w-14 h-14 rounded-xl bg-brand-blue/10 flex items-center justify-center mb-6">
                  <Target className="h-7 w-7 text-brand-blue" />
                </div>
                <h3 className="text-2xl font-bold mb-4">Our Mission</h3>
                <p className="text-muted-foreground leading-relaxed">
                  To empower businesses and individuals to achieve unparalleled performance through 
                  clarity, structured systems, and optimized strategies. We bridge the gap between 
                  where you are and where you are destined to be.
                </p>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/70 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="w-14 h-14 rounded-xl bg-brand-green/10 flex items-center justify-center mb-6">
                  <Eye className="h-7 w-7 text-brand-green" />
                </div>
                <h3 className="text-2xl font-bold mb-4">Our Vision</h3>
                <p className="text-muted-foreground leading-relaxed">
                  To be the premier transformation partner for organizations and individuals seeking 
                  to unlock their full potential, fostering a world where clarity drives success and 
                  every entity operates at peak performance.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Founder Section */}
      <section className="section-padding bg-secondary/30">
        <div className="container-wide">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Image */}
            <div className="relative order-2 lg:order-1">
              <div className="aspect-[4/5] rounded-2xl bg-gradient-to-br from-primary/10 via-secondary to-transparent overflow-hidden">
                <img 
                  src={dotunImage} 
                  alt="Dotun Oyewoye (PDot) - Founder & CEO of Ultra Shift Limited"
                  className="w-full h-full object-cover object-top"
                />
              </div>
              
              {/* Name card overlay */}
              <div className="absolute bottom-6 left-6 right-6 bg-background/90 backdrop-blur-sm rounded-xl p-4 shadow-elegant">
                <p className="font-bold text-xl mb-1">Dotun Oyewoye</p>
                <p className="text-muted-foreground">Founder & CEO</p>
              </div>

              {/* Decorative bars */}
              <div className="absolute -bottom-4 -right-4 flex gap-3">
                <div className="w-4 h-20 bg-brand-green rounded-full" />
                <div className="w-4 h-16 bg-brand-blue rounded-full" />
                <div className="w-4 h-24 bg-brand-red rounded-full" />
                <div className="w-4 h-18 bg-brand-yellow rounded-full" />
              </div>
            </div>

            {/* Content */}
            <div className="order-1 lg:order-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-yellow/10 text-brand-yellow text-sm font-medium mb-6">
                <Award className="h-4 w-4" />
                Meet the Founder
              </div>

              <h2 className="mb-6">Dotun Oyewoye (PDot)</h2>
              
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                With over 15 years of experience spanning corporate leadership, strategic consulting, 
                and personal development coaching, PDot founded Ultra Shift Limited with a singular 
                vision: to help organizations and individuals shift from confusion to clarity, and 
                from potential to peak performance.
              </p>

              <p className="text-muted-foreground mb-8 leading-relaxed">
                His unique approach combines rigorous business acumen with a deep understanding of 
                human psychology, creating transformation programs that address both organizational 
                systems and individual mindsets. PDot believes that sustainable success begins with 
                clarity—knowing exactly where you want to go and having the structured systems to get there.
              </p>

              <blockquote className="border-l-4 border-brand-blue pl-6 italic text-lg mb-8">
                "Success begins with clarity. When you know exactly what you want and have the 
                systems to achieve it, extraordinary results become inevitable."
              </blockquote>

              <ul className="space-y-3">
                {milestones.map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-brand-green flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <ValuesSection />

      {/* CTA */}
      <CTASection
        title="Ready to Partner with Us?"
        description="Let's discuss how Ultra Shift can help you achieve clarity and elevate your performance."
        variant="gradient"
      />
    </Layout>
  );
};

export default About;
