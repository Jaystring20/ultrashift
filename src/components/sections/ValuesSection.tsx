import { Lightbulb, TrendingUp, Sparkles, Shield, Zap } from "lucide-react";

const values = [
  {
    icon: Lightbulb,
    title: "Clarity",
    description: "We cut through complexity to reveal what truly matters, enabling focused and effective decision-making.",
    color: "brand-blue",
  },
  {
    icon: TrendingUp,
    title: "Performance",
    description: "We're obsessed with results. Every strategy, every system is designed to elevate your measurable outcomes.",
    color: "brand-green",
  },
  {
    icon: Sparkles,
    title: "Innovation",
    description: "We embrace forward-thinking solutions, combining proven methodologies with cutting-edge approaches.",
    color: "brand-yellow",
  },
  {
    icon: Shield,
    title: "Integrity",
    description: "Honesty and transparency form the bedrock of every engagement. Your trust is our most valued asset.",
    color: "brand-red",
  },
  {
    icon: Zap,
    title: "Empowerment",
    description: "We don't just solve problems—we transfer knowledge and build capabilities for lasting independence.",
    color: "brand-blue",
  },
];

export function ValuesSection() {
  return (
    <section className="section-padding">
      <div className="container-wide">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="mb-4">Why Choose Ultra Shift</h2>
          <p className="text-lg text-muted-foreground">
            Our core values guide every engagement and define how we deliver exceptional results
          </p>
        </div>

        {/* Values Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {values.map((value, index) => (
            <div
              key={value.title}
              className="text-center group"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className={`w-16 h-16 mx-auto rounded-2xl bg-${value.color}/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                <value.icon className={`h-8 w-8 text-${value.color}`} />
              </div>
              <h4 className="font-semibold mb-2">{value.title}</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {value.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
