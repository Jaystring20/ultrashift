import { Lightbulb, TrendingUp, Sparkles, Shield, Zap } from "lucide-react";

const values = [
  {
    icon: Lightbulb,
    title: "Clarity",
    description: "We cut through complexity to reveal what truly matters, enabling focused and effective decision-making.",
    color: "brand-blue",
    gradient: "from-brand-blue/20 to-brand-blue/5",
  },
  {
    icon: TrendingUp,
    title: "Performance",
    description: "We're obsessed with results. Every strategy, every system is designed to elevate your measurable outcomes.",
    color: "brand-green",
    gradient: "from-brand-green/20 to-brand-green/5",
  },
  {
    icon: Sparkles,
    title: "Innovation",
    description: "We embrace forward-thinking solutions, combining proven methodologies with cutting-edge approaches.",
    color: "brand-yellow",
    gradient: "from-brand-yellow/20 to-brand-yellow/5",
  },
  {
    icon: Shield,
    title: "Integrity",
    description: "Honesty and transparency form the bedrock of every engagement. Your trust is our most valued asset.",
    color: "brand-red",
    gradient: "from-brand-red/20 to-brand-red/5",
  },
  {
    icon: Zap,
    title: "Empowerment",
    description: "We don't just solve problems—we transfer knowledge and build capabilities for lasting independence.",
    color: "brand-blue",
    gradient: "from-brand-blue/20 to-brand-blue/5",
  },
];

export function ValuesSection() {
  return (
    <section className="section-padding relative overflow-hidden">
      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-blue/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-brand-green/10 rounded-full blur-[100px]" />
      </div>

      <div className="container-wide relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 opacity-0 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-6">
            <span className="text-sm font-medium">Our Core Values</span>
          </div>
          <h2 className="mb-4">Why Choose Ultra Shift</h2>
          <p className="text-lg text-muted-foreground">
            Our core values guide every engagement and define how we deliver exceptional results
          </p>
        </div>

        {/* Values Grid - Bento style */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
          {values.map((value, index) => (
            <div
              key={value.title}
              className="opacity-0 animate-fade-in"
              style={{ animationDelay: `${(index + 1) * 100}ms` }}
            >
              <div className="group relative h-full rounded-2xl glass-card overflow-hidden hover-lift p-6">
                {/* Background gradient */}
                <div className={`absolute inset-0 bg-gradient-to-br ${value.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                
                {/* Glow effect on hover */}
                <div className={`absolute -inset-1 bg-${value.color}/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-50 transition-opacity duration-500`} />
                
                <div className="relative z-10">
                  {/* Icon */}
                  <div className={`w-14 h-14 rounded-xl bg-${value.color}/10 border border-${value.color}/20 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500`}>
                    <value.icon className={`h-7 w-7 text-${value.color}`} />
                  </div>
                  
                  {/* Content */}
                  <h4 className="font-bold text-lg mb-2 group-hover:text-foreground transition-colors">{value.title}</h4>
                  <p className="text-sm text-muted-foreground leading-relaxed group-hover:text-muted-foreground/90 transition-colors">
                    {value.description}
                  </p>
                </div>

                {/* Bottom accent */}
                <div className={`absolute bottom-0 left-0 right-0 h-0.5 bg-${value.color}/30 group-hover:bg-${value.color}/60 transition-colors`} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}