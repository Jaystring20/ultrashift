import { Layout } from "@/components/layout/Layout";
import { CTASection } from "@/components/sections/CTASection";
import { ValuesSection } from "@/components/sections/ValuesSection";
import { CheckCircle2, Target, Eye, Award, Sparkles } from "lucide-react";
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
      <section className="section-padding relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 gradient-mesh opacity-40" />
        
        <div className="container-wide relative z-10">
          <div className="max-w-3xl opacity-0 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-6">
              <Sparkles className="h-4 w-4 text-brand-yellow" />
              <span className="text-sm font-medium">About Us</span>
            </div>
            <h1 className="mb-6">About <span className="whitespace-nowrap">Ultra Shift</span> Limited</h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              A business transformation consultancy dedicated to empowering organizations and 
              individuals to achieve unparalleled performance through clarity, structured systems, 
              and optimized strategies.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="section-padding-sm relative">
        <div className="container-wide">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Mission Card */}
            <div className="opacity-0 animate-fade-in animate-delay-100">
              <div className="glass-panel rounded-2xl p-8 h-full relative overflow-hidden hover-lift group">
                <div className="absolute inset-0 bg-gradient-to-br from-brand-blue/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                <div className="relative z-10">
                  <div className="w-14 h-14 rounded-xl bg-brand-blue/10 border border-brand-blue/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                    <Target className="h-7 w-7 text-brand-blue" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4">Our Mission</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    To empower businesses and individuals to achieve unparalleled performance through 
                    clarity, structured systems, and optimized strategies. We bridge the gap between 
                    where you are and where you are destined to be.
                  </p>
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-blue/30" />
              </div>
            </div>

            {/* Vision Card */}
            <div className="opacity-0 animate-fade-in animate-delay-200">
              <div className="glass-panel rounded-2xl p-8 h-full relative overflow-hidden hover-lift group">
                <div className="absolute inset-0 bg-gradient-to-br from-brand-green/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                <div className="relative z-10">
                  <div className="w-14 h-14 rounded-xl bg-brand-green/10 border border-brand-green/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                    <Eye className="h-7 w-7 text-brand-green" />
                  </div>
                  <h3 className="text-2xl font-bold mb-4">Our Vision</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    To be the premier transformation partner for organizations and individuals seeking 
                    to unlock their full potential, fostering a world where clarity drives success and 
                    every entity operates at peak performance.
                  </p>
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-green/30" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Founder Section */}
      <section className="section-padding relative overflow-hidden">
        {/* Background elements */}
        <div className="absolute inset-0">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-brand-blue/10 rounded-full blur-[100px] animate-float-slow" />
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-brand-green/10 rounded-full blur-[100px] animate-float-slow animate-delay-400" />
        </div>

        <div className="container-wide relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Image */}
            <div className="relative order-2 lg:order-1 opacity-0 animate-fade-in-left animate-delay-200">
              <div className="aspect-[4/5] rounded-3xl overflow-hidden glass-panel p-2">
                <img 
                  src={dotunImage} 
                  alt="Dotun Oyewoye (PDot) - Founder & CEO of Ultra Shift Limited"
                  className="w-full h-full object-cover object-top rounded-2xl"
                />
              </div>
              
              {/* Name card overlay */}
              <div className="absolute bottom-8 left-8 right-8 glass-card-strong rounded-2xl p-5">
                <p className="font-bold text-xl mb-1">Dotun Oyewoye</p>
                <p className="text-muted-foreground">Founder & CEO</p>
              </div>

              {/* Decorative bars */}
              <div className="absolute -bottom-4 -right-4 flex gap-2 brand-bars">
                <div className="h-20 animate-float" style={{ animationDelay: "0s" }} />
                <div className="h-16 animate-float" style={{ animationDelay: "0.3s" }} />
                <div className="h-24 animate-float" style={{ animationDelay: "0.6s" }} />
                <div className="h-14 animate-float" style={{ animationDelay: "0.9s" }} />
              </div>
            </div>

            {/* Content */}
            <div className="order-1 lg:order-2 opacity-0 animate-fade-in-right animate-delay-300">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-6">
                <Award className="h-4 w-4 text-brand-yellow" />
                <span className="text-sm font-medium">Meet the Founder</span>
              </div>

              <h2 className="mb-6">Dotun Oyewoye (PDot)</h2>
              
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                With over 15 years of experience spanning corporate leadership, strategic consulting, 
                and personal development coaching, PDot founded <span className="whitespace-nowrap">Ultra Shift</span> Limited with a singular 
                vision: to help organizations and individuals shift from confusion to clarity, and 
                from potential to peak performance.
              </p>

              <p className="text-muted-foreground mb-8 leading-relaxed">
                His unique approach combines rigorous business acumen with a deep understanding of 
                human psychology, creating transformation programs that address both organizational 
                systems and individual mindsets. PDot believes that sustainable success begins with 
                clarity—knowing exactly where you want to go and having the structured systems to get there.
              </p>

              <blockquote className="glass-card rounded-xl p-6 mb-8 border-l-4 border-brand-blue">
                <p className="italic text-lg">
                  "Success begins with clarity. When you know exactly what you want and have the 
                  systems to achieve it, extraordinary results become inevitable."
                </p>
              </blockquote>

              <ul className="space-y-3">
                {milestones.map((item, index) => (
                  <li 
                    key={item} 
                    className="flex items-center gap-3 opacity-0 animate-fade-in"
                    style={{ animationDelay: `${400 + index * 100}ms` }}
                  >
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