import { Link } from "react-router-dom";
import { Building2, UserCircle, Heart, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

const pillars = [
  {
    icon: Building2,
    title: "Consulting & Corporate Training",
    description: "Strategy Advisory, HR Management, Digital Transformation, Operations Excellence",
    target: "SMEs to Government Agencies",
    colorClass: "brand-blue",
    bgGradient: "from-brand-blue/20 via-brand-blue/5 to-transparent",
    href: "/services",
    services: ["Strategy Advisory", "Operations Advisory", "Digital Transformation", "HR Management"],
    featured: true,
  },
  {
    icon: UserCircle,
    title: "Professional Coaching",
    description: "Executive & Personal Coaching, Goal-setting workshops, Leadership development",
    target: "Leaders and professionals",
    colorClass: "brand-green",
    bgGradient: "from-brand-green/20 via-brand-green/5 to-transparent",
    href: "/services/coaching",
    services: ["Executive Coaching", "Personal Development", "Leadership Training", "Goal Setting"],
    featured: false,
  },
  {
    icon: Heart,
    title: "Marriage Counselling",
    description: "Relationship guidance, conflict resolution, building lasting family foundations",
    target: "Couples building lasting homes",
    colorClass: "brand-red",
    bgGradient: "from-brand-red/20 via-brand-red/5 to-transparent",
    href: "/contact",
    services: ["Relationship Guidance", "Conflict Resolution", "Family Foundation", "Pre-marital Counselling"],
    featured: false,
  },
];

export function PillarsSection() {
  return (
    <section className="section-padding relative overflow-hidden">
      {/* Background gradient mesh */}
      <div className="absolute inset-0 gradient-mesh opacity-50" />
      
      <div className="container-wide relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 opacity-0 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-6">
            <Sparkles className="h-4 w-4 text-brand-yellow" />
            <span className="text-sm font-medium">Our Expertise</span>
          </div>
          <h2 className="mb-4">The 3 Core Pillars</h2>
          <p className="text-lg text-muted-foreground">
            Comprehensive transformation across business, personal, and relationship dimensions
          </p>
        </div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-4 md:gap-6">
          {/* Featured Pillar - Large Card */}
          <div className="lg:col-span-7 opacity-0 animate-fade-in animate-delay-200">
            <div className={`group relative h-full min-h-[420px] rounded-2xl glass-panel overflow-hidden hover-lift`}>
              {/* Background gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${pillars[0].bgGradient}`} />
              
              {/* Decorative shapes */}
              <div className="absolute top-8 right-8 w-32 h-32 rounded-full bg-brand-blue/10 blur-2xl animate-float" />
              <div className="absolute bottom-8 left-8 w-24 h-24 rounded-full bg-brand-green/10 blur-2xl animate-float animate-delay-300" />
              
              {/* Content */}
              <div className="relative h-full p-8 lg:p-10 flex flex-col">
                {/* Icon */}
                <div className={`w-16 h-16 rounded-2xl bg-${pillars[0].colorClass}/10 border border-${pillars[0].colorClass}/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500`}>
                  <Building2 className={`h-8 w-8 text-${pillars[0].colorClass}`} />
                </div>

                {/* Title & Description */}
                <h3 className="text-2xl lg:text-3xl font-bold mb-3">{pillars[0].title}</h3>
                <p className="text-muted-foreground text-lg mb-6 max-w-lg">{pillars[0].description}</p>

                {/* Services */}
                <div className="flex flex-wrap gap-2 mb-auto">
                  {pillars[0].services.map((service) => (
                    <span 
                      key={service} 
                      className="px-3 py-1.5 rounded-full text-sm bg-background/50 backdrop-blur-sm border border-border/50"
                    >
                      {service}
                    </span>
                  ))}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between mt-8 pt-6 border-t border-border/30">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Who it's for</p>
                    <p className="font-medium">{pillars[0].target}</p>
                  </div>
                  <Button asChild variant="ghost" className="group/btn">
                    <Link to={pillars[0].href}>
                      Explore
                      <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
                    </Link>
                  </Button>
                </div>
              </div>

              {/* Accent bar */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-blue via-brand-green to-brand-yellow" />
            </div>
          </div>

          {/* Stacked Cards Column */}
          <div className="lg:col-span-5 flex flex-col gap-4 md:gap-6">
            {pillars.slice(1).map((pillar, index) => (
              <div 
                key={pillar.title}
                className={`opacity-0 animate-fade-in`}
                style={{ animationDelay: `${(index + 2) * 150}ms` }}
              >
                <div className={`group relative rounded-2xl glass-card overflow-hidden hover-lift`}>
                  {/* Background gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${pillar.bgGradient} opacity-50`} />
                  
                  {/* Content */}
                  <div className="relative p-6 lg:p-8">
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className={`w-14 h-14 rounded-xl bg-${pillar.colorClass}/10 border border-${pillar.colorClass}/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-500`}>
                        <pillar.icon className={`h-7 w-7 text-${pillar.colorClass}`} />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-bold mb-2">{pillar.title}</h3>
                        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">{pillar.description}</p>
                        
                        {/* Services chips - scrollable */}
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {pillar.services.slice(0, 3).map((service) => (
                            <span 
                              key={service} 
                              className="px-2 py-1 rounded-md text-xs bg-background/50 border border-border/30"
                            >
                              {service}
                            </span>
                          ))}
                          {pillar.services.length > 3 && (
                            <span className="px-2 py-1 rounded-md text-xs text-muted-foreground">
                              +{pillar.services.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/30">
                      <p className="text-sm text-muted-foreground">{pillar.target}</p>
                      <Button asChild variant="ghost" size="sm" className="group/btn">
                        <Link to={pillar.href}>
                          Learn More
                          <ArrowRight className="ml-1 h-3 w-3 transition-transform group-hover/btn:translate-x-1" />
                        </Link>
                      </Button>
                    </div>
                  </div>

                  {/* Accent bar */}
                  <div className={`absolute bottom-0 left-0 right-0 h-0.5 bg-${pillar.colorClass}/50`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}