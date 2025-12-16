import { useParams, Navigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { CTASection } from "@/components/sections/CTASection";
import { CheckCircle2, ArrowRight, Users, Building2, Target, Lightbulb } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

interface ServiceData {
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  color: string;
  benefits: string[];
  process: { title: string; description: string }[];
  targetAudience: string[];
  relatedServices: string[];
}

const servicesData: Record<string, ServiceData> = {
  strategy: {
    slug: "strategy",
    title: "Strategy Advisory",
    subtitle: "Navigate complexity with clarity-driven strategic planning",
    description: "Our Strategy Advisory services help organizations cut through complexity to identify what truly matters. We partner with leadership teams to develop actionable strategic plans that align vision with execution, ensuring sustainable growth and competitive advantage.",
    color: "brand-blue",
    benefits: [
      "Clear strategic direction aligned with organizational vision",
      "Actionable roadmaps with measurable milestones",
      "Risk identification and mitigation strategies",
      "Competitive positioning and market analysis",
      "Stakeholder alignment and buy-in",
      "Sustainable growth frameworks",
    ],
    process: [
      { title: "Discovery", description: "Deep dive into your current state, challenges, and aspirations" },
      { title: "Analysis", description: "Comprehensive assessment of internal capabilities and external environment" },
      { title: "Strategy Development", description: "Collaborative creation of strategic options and recommendations" },
      { title: "Implementation Planning", description: "Detailed roadmap with resources, timelines, and accountability" },
    ],
    targetAudience: [
      "CEOs and executive leadership teams",
      "Business owners planning for growth",
      "Organizations undergoing transformation",
      "Companies entering new markets",
    ],
    relatedServices: ["operations", "digital", "branding"],
  },
  operations: {
    slug: "operations",
    title: "Operations Advisory",
    subtitle: "Maximize efficiency through optimized processes and systems",
    description: "Our Operations Advisory practice focuses on transforming how organizations work. We identify inefficiencies, streamline processes, and implement systems that enable peak performance while reducing waste and operational costs.",
    color: "brand-green",
    benefits: [
      "Significant cost reduction through efficiency gains",
      "Streamlined processes with clear workflows",
      "Improved quality and consistency",
      "Enhanced productivity across teams",
      "Scalable operational frameworks",
      "Data-driven decision making",
    ],
    process: [
      { title: "Audit", description: "Comprehensive assessment of current operational processes" },
      { title: "Optimization", description: "Identification of bottlenecks and improvement opportunities" },
      { title: "Redesign", description: "Development of optimized processes and systems" },
      { title: "Implementation", description: "Hands-on support for change management and adoption" },
    ],
    targetAudience: [
      "Operations managers and directors",
      "Manufacturing and production companies",
      "Service delivery organizations",
      "Growing businesses facing scaling challenges",
    ],
    relatedServices: ["strategy", "digital", "hr"],
  },
  health: {
    slug: "health",
    title: "Health Management Consulting",
    subtitle: "Building healthier organizations through comprehensive wellness strategies",
    description: "Our Health Management Consulting services help organizations prioritize the wellbeing of their people. We develop comprehensive wellness programs that improve employee health, reduce absenteeism, and create a culture of care that drives engagement and productivity.",
    color: "brand-red",
    benefits: [
      "Reduced absenteeism and healthcare costs",
      "Improved employee engagement and morale",
      "Comprehensive wellness program design",
      "Mental health support frameworks",
      "Work-life balance initiatives",
      "Health and safety compliance",
    ],
    process: [
      { title: "Assessment", description: "Evaluate current health initiatives and organizational needs" },
      { title: "Program Design", description: "Create tailored wellness programs for your workforce" },
      { title: "Implementation", description: "Roll out programs with training and communication" },
      { title: "Monitoring", description: "Track outcomes and refine programs for continuous improvement" },
    ],
    targetAudience: [
      "HR leaders focused on employee wellbeing",
      "Organizations with high-stress work environments",
      "Companies seeking to improve retention",
      "Healthcare and wellness organizations",
    ],
    relatedServices: ["hr", "coaching", "operations"],
  },
  hr: {
    slug: "hr",
    title: "Human Resources Advisory",
    subtitle: "People-first strategies for organizational excellence",
    description: "Our Human Resources Advisory services help organizations build and maintain high-performing teams. From talent acquisition to organizational development, we provide strategic HR guidance that aligns people practices with business objectives.",
    color: "brand-yellow",
    benefits: [
      "Improved talent acquisition and retention",
      "Performance management systems that drive results",
      "Leadership development programs",
      "Organizational structure optimization",
      "Culture transformation initiatives",
      "HR technology and analytics guidance",
    ],
    process: [
      { title: "HR Audit", description: "Comprehensive review of current HR practices and policies" },
      { title: "Gap Analysis", description: "Identify areas for improvement and strategic priorities" },
      { title: "Solution Design", description: "Develop tailored HR initiatives and programs" },
      { title: "Implementation", description: "Support rollout with change management expertise" },
    ],
    targetAudience: [
      "HR directors and managers",
      "Growing companies building HR infrastructure",
      "Organizations experiencing high turnover",
      "Companies undergoing culture change",
    ],
    relatedServices: ["strategy", "coaching", "health"],
  },
  branding: {
    slug: "branding",
    title: "Branding & Business Development",
    subtitle: "Differentiate, position, and grow your market presence",
    description: "Our Branding & Business Development services help organizations create compelling identities and growth strategies. We work with you to define your unique value proposition, build brand equity, and develop sustainable business development approaches.",
    color: "brand-blue",
    benefits: [
      "Clear brand identity and positioning",
      "Compelling value proposition development",
      "Market expansion strategies",
      "Sales process optimization",
      "Partnership and alliance development",
      "Customer journey optimization",
    ],
    process: [
      { title: "Brand Discovery", description: "Understand your values, audience, and competitive landscape" },
      { title: "Strategy Development", description: "Define positioning, messaging, and growth approach" },
      { title: "Implementation", description: "Execute brand and business development initiatives" },
      { title: "Measurement", description: "Track brand metrics and business development outcomes" },
    ],
    targetAudience: [
      "Startups and new businesses",
      "Companies repositioning or rebranding",
      "Organizations expanding to new markets",
      "Businesses seeking to improve sales",
    ],
    relatedServices: ["strategy", "digital", "coaching"],
  },
  digital: {
    slug: "digital",
    title: "Digital Transformation",
    subtitle: "Modernize operations with strategic technology adoption",
    description: "Our Digital Transformation services help organizations leverage technology to enhance capabilities, improve efficiency, and create new value. We take a strategic, business-first approach to digital adoption that ensures technology serves your objectives.",
    color: "brand-green",
    benefits: [
      "Modernized technology infrastructure",
      "Improved operational efficiency",
      "Enhanced customer experience",
      "Data-driven insights and analytics",
      "Automation of routine processes",
      "Competitive technology advantage",
    ],
    process: [
      { title: "Assessment", description: "Evaluate current digital maturity and technology landscape" },
      { title: "Roadmap", description: "Develop prioritized digital transformation plan" },
      { title: "Implementation", description: "Execute technology initiatives with change management" },
      { title: "Optimization", description: "Continuously improve and adapt to emerging technologies" },
    ],
    targetAudience: [
      "Traditional businesses seeking modernization",
      "Organizations with legacy systems",
      "Companies looking to improve customer experience",
      "Businesses seeking competitive advantage through technology",
    ],
    relatedServices: ["strategy", "operations", "branding"],
  },
  coaching: {
    slug: "coaching",
    title: "Personal Coaching & Training",
    subtitle: "Unlock your potential through guided personal development",
    description: "Our Personal Coaching & Training services provide one-on-one and group coaching for leaders and professionals seeking growth. We help individuals gain clarity on their goals, develop new capabilities, and achieve meaningful personal and professional transformation.",
    color: "brand-red",
    benefits: [
      "Clarity on personal and professional goals",
      "Enhanced leadership capabilities",
      "Improved decision-making and problem-solving",
      "Better work-life balance",
      "Increased confidence and self-awareness",
      "Accountability for sustained progress",
    ],
    process: [
      { title: "Initial Assessment", description: "Understand your goals, challenges, and aspirations" },
      { title: "Goal Setting", description: "Define clear, meaningful objectives with timelines" },
      { title: "Coaching Sessions", description: "Regular sessions focused on growth and accountability" },
      { title: "Progress Review", description: "Evaluate outcomes and set new development goals" },
    ],
    targetAudience: [
      "Executives and senior leaders",
      "Entrepreneurs and business owners",
      "Professionals seeking career advancement",
      "Individuals navigating life transitions",
    ],
    relatedServices: ["hr", "strategy", "health"],
  },
};

const ServicePage = () => {
  const { slug } = useParams<{ slug: string }>();

  if (!slug || !servicesData[slug]) {
    return <Navigate to="/services" replace />;
  }

  const service = servicesData[slug];

  return (
    <Layout>
      {/* Hero */}
      <section className="section-padding bg-secondary/30">
        <div className="container-wide">
          <div className="max-w-3xl">
            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-${service.color}/10 text-${service.color} text-sm font-medium mb-6`}>
              Service
            </div>
            <h1 className="mb-4">{service.title}</h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              {service.subtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Description */}
      <section className="section-padding">
        <div className="container-wide">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
            <div>
              <h2 className="text-2xl md:text-3xl mb-6">Overview</h2>
              <p className="text-lg text-muted-foreground leading-relaxed mb-8">
                {service.description}
              </p>
              <Button asChild size="lg">
                <Link to="/contact">
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>

            {/* Benefits */}
            <div>
              <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <Lightbulb className={`h-5 w-5 text-${service.color}`} />
                Key Benefits
              </h3>
              <ul className="space-y-3">
                {service.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3">
                    <CheckCircle2 className={`h-5 w-5 text-${service.color} flex-shrink-0 mt-0.5`} />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="section-padding bg-secondary/30">
        <div className="container-wide">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="mb-4">Our Process</h2>
            <p className="text-lg text-muted-foreground">
              A structured approach to delivering measurable results
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {service.process.map((step, index) => (
              <Card key={step.title} className="border-border/50 bg-card/70 backdrop-blur-sm relative overflow-hidden">
                <div className={`absolute top-0 left-0 right-0 h-1 bg-${service.color}`} />
                <CardContent className="p-6">
                  <div className="text-4xl font-bold text-muted-foreground/30 mb-4">
                    {String(index + 1).padStart(2, "0")}
                  </div>
                  <h4 className="font-semibold text-lg mb-2">{step.title}</h4>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Target Audience */}
      <section className="section-padding">
        <div className="container-wide">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-2xl md:text-3xl mb-6 flex items-center gap-3">
                <Users className={`h-7 w-7 text-${service.color}`} />
                Who This Is For
              </h2>
              <ul className="space-y-4">
                {service.targetAudience.map((audience) => (
                  <li key={audience} className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full bg-${service.color}`} />
                    <span className="text-lg">{audience}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Related Services */}
            <div>
              <h3 className="text-xl font-semibold mb-6 flex items-center gap-2">
                <Building2 className="h-5 w-5 text-muted-foreground" />
                Related Services
              </h3>
              <div className="space-y-3">
                {service.relatedServices.map((relatedSlug) => {
                  const related = servicesData[relatedSlug];
                  if (!related) return null;
                  return (
                    <Link
                      key={relatedSlug}
                      to={`/services/${relatedSlug}`}
                      className="block p-4 rounded-lg border border-border/50 hover:bg-secondary/50 transition-colors group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{related.title}</span>
                        <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTASection
        title={`Ready to Get Started with ${service.title}?`}
        description="Book a complimentary discovery call to discuss your specific challenges and how we can help."
        variant="gradient"
      />
    </Layout>
  );
};

export default ServicePage;
