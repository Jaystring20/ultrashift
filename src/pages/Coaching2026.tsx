import { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { 
  Calendar, Users, CheckCircle2, Gift, Star, ArrowRight, 
  Clock, Target, Zap, Award, MessageCircle, ChevronDown
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import dotunImage from "@/assets/dotun-oyawoye.jpeg";
import coachingBanner from "@/assets/2026-coaching-banner.png";
import coachingFlierPortrait from "@/assets/2026-coaching-flier-portrait.jpg";

const phases = [
  {
    phase: "Phase 1",
    title: "CLARITY",
    weeks: "Weeks 1-4",
    color: "brand-blue",
    items: ["Goal-setting mastery", "Vision definition & refinement", "Mindset reset & limiting beliefs"],
  },
  {
    phase: "Phase 2",
    title: "ALIGNMENT",
    weeks: "Weeks 5-8",
    color: "brand-green",
    items: ["Systems & structures implementation", "Time management mastery", "Accountability partnerships"],
  },
  {
    phase: "Phase 3",
    title: "ACCELERATION",
    weeks: "Weeks 9-12",
    color: "brand-yellow",
    items: ["Performance optimization", "Leadership development", "Results review & next steps"],
  },
];

const bonuses = [
  { title: "Vision Board Party (Virtual)", value: "₦15,000", description: "Interactive session to visualize your 2026 goals" },
  { title: "Mindset Reset Mastery™ Mini-Course", value: "₦25,000", description: "Self-paced program for breaking limiting beliefs" },
  { title: "2 Months Post-Program Accountability", value: "₦40,000", description: "Continued support after the program ends" },
  { title: "20% Discount on 1:1 Coaching", value: "₦50,000", description: "Exclusive rate for program participants" },
];

const packages = [
  {
    name: "Standard",
    price: "₦50,000",
    popular: false,
    features: ["Full 12-week program access", "Weekly group coaching sessions", "All 4 exclusive bonuses", "Private community access", "Session recordings"],
  },
  {
    name: "Early Bird",
    price: "₦40,000",
    popular: true,
    originalPrice: "₦50,000",
    features: ["Everything in Standard", "Priority seating", "Early access to recordings", "Bonus: 1x private 15-min call", "Save ₦10,000"],
  },
  {
    name: "Team Package",
    price: "₦475,000 - ₦600,000",
    popular: false,
    features: ["Up to 10 participants", "Custom team coaching session", "Team accountability framework", "Organization-wide impact", "Dedicated support"],
  },
];

const whoItsFor = [
  "Professionals ready to take their career to the next level",
  "Entrepreneurs seeking clarity and systems for growth",
  "Leaders who want to inspire and lead more effectively",
  "Anyone committed to making 2026 their breakthrough year",
  "Individuals who value accountability and community",
];

const whoItsNotFor = [
  "Those looking for quick fixes without putting in the work",
  "People not ready to commit to weekly sessions",
  "Anyone unwilling to be vulnerable and grow",
];

const faqs = [
  {
    question: "What if I can't attend all the live sessions?",
    answer: "All sessions are recorded and made available within 24 hours. While live attendance is encouraged for the interactive experience, you can catch up at your convenience.",
  },
  {
    question: "Is this program virtual or in-person?",
    answer: "The program is delivered virtually via Zoom, making it accessible from anywhere. This allows for maximum flexibility while maintaining the intimate group experience.",
  },
  {
    question: "I've never done group coaching before. Is this right for me?",
    answer: "Absolutely! Group coaching offers unique benefits including peer support, diverse perspectives, and accountability. Our experienced facilitator ensures everyone gets value regardless of their coaching experience.",
  },
  {
    question: "Can I join if the program has already started?",
    answer: "We accept late enrollments up to Week 2. After that, we recommend waiting for the next cohort to ensure you get the full foundational experience.",
  },
  {
    question: "What's the refund policy?",
    answer: "We offer a full refund if you decide to withdraw before the first session. After the program begins, refunds are not available, but you can transfer your spot to another person.",
  },
  {
    question: "How much time should I commit each week?",
    answer: "Plan for approximately 3-4 hours per week: 2 hours for the live session and 1-2 hours for reflection, exercises, and community engagement.",
  },
];

const Coaching2026 = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    package: "early-bird",
  });

  // Countdown to January 20, 2026
  useEffect(() => {
    const targetDate = new Date("2026-01-20T09:00:00").getTime();

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance > 0) {
        setCountdown({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000),
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Parallax scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    await new Promise((resolve) => setTimeout(resolve, 1000));

    toast({
      title: "Registration Received!",
      description: "Thank you for registering. We'll send confirmation details to your email shortly.",
    });

    setFormData({
      name: "",
      email: "",
      phone: "",
      company: "",
      package: "early-bird",
    });
    setIsSubmitting(false);
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden bg-background">
        {/* Subtle grid pattern - parallax */}
        <div 
          className="absolute inset-0 opacity-[0.03]" 
          style={{
            backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px),
                             linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
            transform: `translateY(${scrollY * 0.1}px)`,
          }}
        />

        {/* Gradient orbs - parallax */}
        <div className="absolute inset-0 overflow-hidden">
          <div 
            className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-gradient-radial from-brand-blue/10 via-transparent to-transparent rounded-full transition-transform duration-100"
            style={{ transform: `translateY(${scrollY * 0.2}px) translateX(${scrollY * -0.05}px)` }}
          />
          <div 
            className="absolute bottom-[-20%] left-[-5%] w-[500px] h-[500px] bg-gradient-radial from-brand-green/8 via-transparent to-transparent rounded-full transition-transform duration-100"
            style={{ transform: `translateY(${scrollY * 0.15}px) translateX(${scrollY * 0.03}px)` }}
          />
        </div>

        {/* Horizontal accent line - parallax */}
        <div 
          className="absolute top-1/2 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border/40 to-transparent"
          style={{ transform: `translateY(${scrollY * 0.05}px)` }}
        />

        {/* Main content */}
        <div className="container-wide relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-3 mb-8 opacity-0 animate-fade-in">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-brand-green animate-pulse-soft" />
                <div className="w-1.5 h-1.5 rounded-full bg-brand-blue animate-pulse-soft" style={{ animationDelay: "0.2s" }} />
                <div className="w-1.5 h-1.5 rounded-full bg-brand-red animate-pulse-soft" style={{ animationDelay: "0.4s" }} />
                <div className="w-1.5 h-1.5 rounded-full bg-brand-yellow animate-pulse-soft" style={{ animationDelay: "0.6s" }} />
              </div>
              <span className="text-sm font-medium tracking-wide text-muted-foreground">
                January 20, 2026
              </span>
            </div>

            {/* Main headline */}
            <div className="space-y-2 mb-6">
              <p className="text-lg md:text-xl text-muted-foreground opacity-0 animate-fade-in animate-delay-100">
                12-Week Transformational Program
              </p>
              <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold tracking-tight opacity-0 animate-blur-in animate-delay-200">
                <span className="block">
                  <span className="relative inline-block group cursor-pointer">
                    <span className="relative z-10 text-brand-blue transition-all duration-300 group-hover:text-brand-green">
                      Group
                    </span>
                    <span className="absolute -bottom-1 left-0 right-0 h-2 bg-brand-blue/20 -z-10 skew-x-[-12deg] transition-all duration-300 group-hover:bg-brand-green/30 group-hover:h-3" />
                  </span>
                  {" "}Coaching
                </span>
                <span className="block mt-1">
                  <span className="relative inline-block group cursor-pointer">
                    <span className="relative z-10 text-brand-green transition-all duration-300 group-hover:text-brand-yellow">
                      Experience
                    </span>
                    <span className="absolute -bottom-1 left-0 right-0 h-2 bg-brand-green/20 -z-10 skew-x-[-12deg] transition-all duration-300 group-hover:bg-brand-yellow/30 group-hover:h-3" />
                  </span>
                </span>
              </h1>
            </div>

            {/* Tagline */}
            <p className="text-base md:text-lg opacity-0 animate-fade-in animate-delay-300 mb-4">
              <span className="text-brand-blue hover:text-brand-green transition-colors duration-300 cursor-default">Clarity</span>
              <span className="text-muted-foreground"> • </span>
              <span className="text-brand-green hover:text-brand-yellow transition-colors duration-300 cursor-default">Alignment</span>
              <span className="text-muted-foreground"> • </span>
              <span className="text-brand-yellow hover:text-brand-red transition-colors duration-300 cursor-default">Acceleration</span>
            </p>

            {/* Description */}
            <p className="text-muted-foreground max-w-xl mx-auto mb-10 opacity-0 animate-fade-in animate-delay-400">
              Join a community of{" "}
              <span className="text-foreground font-medium hover:text-brand-blue transition-colors duration-300 cursor-default">
                growth-minded individuals
              </span>
              {" "}committed to making 2026 their{" "}
              <span className="text-foreground font-medium hover:text-brand-green transition-colors duration-300 cursor-default">
                breakthrough year
              </span>.
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row justify-center gap-4 mb-16 opacity-0 animate-fade-in animate-delay-500">
              <Button asChild size="lg" className="group h-14 px-8 text-base">
                <a href="#register">
                  Secure Your Spot
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </a>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-14 px-8 text-base border-border/60 hover:bg-secondary/50">
                <a href="#program">Learn More</a>
              </Button>
            </div>

            {/* Countdown */}
            <div className="opacity-0 animate-fade-in animate-delay-600">
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-4">Program Starts In</p>
              <div className="inline-flex items-center gap-2 md:gap-4">
                {[
                  { label: "Days", value: countdown.days },
                  { label: "Hours", value: countdown.hours },
                  { label: "Min", value: countdown.minutes },
                  { label: "Sec", value: countdown.seconds },
                ].map((item, index) => (
                  <div key={item.label} className="flex items-center gap-2 md:gap-4">
                    <div className="text-center">
                      <div className="w-16 md:w-20 h-16 md:h-20 rounded-xl bg-secondary/50 border border-border/50 flex items-center justify-center backdrop-blur-sm">
                        <span className="text-2xl md:text-3xl font-bold tabular-nums">{String(item.value).padStart(2, '0')}</span>
                      </div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground mt-2">{item.label}</div>
                    </div>
                    {index < 3 && <span className="text-2xl text-muted-foreground/50 hidden md:block">:</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Corner accents */}
        <div className="absolute top-8 right-8 w-12 h-12 border-t border-r border-border/30 hidden lg:block" />
        <div className="absolute bottom-8 left-8 w-12 h-12 border-b border-l border-border/30 hidden lg:block" />
      </section>

      {/* Landscape Banner */}
      <section className="py-8 bg-secondary/20">
        <div className="container-wide">
          <img 
            src={coachingBanner} 
            alt="2026 Group Coaching Experience - A 12-Week Transformational Journey"
            className="w-full h-auto object-contain rounded-xl shadow-elegant"
          />
        </div>
      </section>

      {/* Program Breakdown */}
      <section id="program" className="section-padding">
        <div className="container-wide">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="mb-4">The 12-Week Journey</h2>
            <p className="text-lg text-muted-foreground">
              Three powerful phases designed to transform how you approach goals, build systems, and accelerate results
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {phases.map((phase) => (
              <Card key={phase.phase} className={`border-border/50 bg-card/70 backdrop-blur-sm relative overflow-hidden`}>
                <div className={`absolute top-0 left-0 right-0 h-2 bg-${phase.color}`} />
                <CardHeader>
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline">{phase.phase}</Badge>
                    <span className="text-sm text-muted-foreground">{phase.weeks}</span>
                  </div>
                  <CardTitle className="text-2xl">{phase.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {phase.items.map((item) => (
                      <li key={item} className="flex items-start gap-3">
                        <CheckCircle2 className={`h-5 w-5 text-${phase.color} flex-shrink-0 mt-0.5`} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Bonuses */}
      <section className="section-padding bg-secondary/30">
        <div className="container-wide">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-yellow/10 text-brand-yellow text-sm font-medium mb-4">
              <Gift className="h-4 w-4" />
              Exclusive Bonuses
            </div>
            <h2 className="mb-4">₦130,000+ in Free Bonuses</h2>
            <p className="text-lg text-muted-foreground">
              Every participant receives these exclusive additions at no extra cost
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {bonuses.map((bonus) => (
              <Card key={bonus.title} className="border-border/50 bg-card/70 backdrop-blur-sm">
                <CardHeader>
                  <div className="text-2xl font-bold text-brand-green mb-2">{bonus.value}</div>
                  <CardTitle className="text-lg">{bonus.title}</CardTitle>
                  <CardDescription>{bonus.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Your Guide - PDot */}
      <section className="section-padding relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 gradient-mesh opacity-30" />
        
        <div className="container-wide relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="relative opacity-0 animate-fade-in-left">
              <div className="aspect-[4/5] rounded-3xl overflow-hidden glass-panel p-2">
                <img 
                  src={dotunImage} 
                  alt="Dotun Oyewoye (PDot) - Your Guide for the 2026 Group Coaching Experience"
                  className="w-full h-full object-cover object-top rounded-2xl"
                />
              </div>
              
              {/* Name card overlay */}
              <div className="absolute bottom-8 left-8 right-8 glass-card-strong rounded-2xl p-5">
                <p className="font-bold text-xl mb-1">Dotun Oyewoye</p>
                <p className="text-muted-foreground">Your Guide</p>
              </div>

              {/* Decorative bars */}
              <div className="absolute -bottom-4 -right-4 flex gap-2 brand-bars">
                <div className="h-20 animate-float" style={{ animationDelay: "0s" }} />
                <div className="h-16 animate-float" style={{ animationDelay: "0.3s" }} />
                <div className="h-24 animate-float" style={{ animationDelay: "0.6s" }} />
                <div className="h-14 animate-float" style={{ animationDelay: "0.9s" }} />
              </div>
            </div>

            <div className="opacity-0 animate-fade-in-right">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-6">
                <Award className="h-4 w-4 text-brand-yellow" />
                <span className="text-sm font-medium">Meet Your Guide</span>
              </div>

              <h2 className="mb-6">Dotun Oyewoye (PDot)</h2>

              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                With over 15 years of experience in corporate leadership and personal development coaching, 
                PDot has helped hundreds of individuals and organizations achieve breakthrough results.
              </p>

              <blockquote className="glass-card rounded-xl p-6 mb-8 border-l-4 border-brand-blue">
                <p className="italic text-lg">
                  "Success begins with clarity. When you know exactly what you want and have the 
                  systems to achieve it, extraordinary results become inevitable."
                </p>
              </blockquote>

              <div className="flex flex-wrap gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-brand-green/10 flex items-center justify-center">
                    <Target className="h-5 w-5 text-brand-green" />
                  </div>
                  <span>500+ individuals coached</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-brand-yellow/10 flex items-center justify-center">
                    <Zap className="h-5 w-5 text-brand-yellow" />
                  </div>
                  <span>15+ years experience</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="section-padding bg-secondary/30">
        <div className="container-wide">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="mb-4">Investment Options</h2>
            <p className="text-lg text-muted-foreground">
              Choose the package that works best for you
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {packages.map((pkg) => (
              <Card 
                key={pkg.name} 
                className={`relative border-border/50 ${pkg.popular ? 'border-brand-green shadow-lg scale-105' : 'bg-card/70 backdrop-blur-sm'}`}
              >
                {pkg.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <Badge className="bg-brand-green text-white">Most Popular</Badge>
                  </div>
                )}
                <CardHeader className="text-center">
                  <CardTitle>{pkg.name}</CardTitle>
                  <div className="mt-4">
                    {pkg.originalPrice && (
                      <span className="text-lg text-muted-foreground line-through mr-2">{pkg.originalPrice}</span>
                    )}
                    <span className="text-3xl font-bold">{pkg.price}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {pkg.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-brand-green flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button asChild className="w-full" variant={pkg.popular ? "default" : "outline"}>
                    <a href="#register">Select Package</a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Who This Is For */}
      <section className="section-padding">
        <div className="container-wide">
          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="mb-6 flex items-center gap-3">
                <CheckCircle2 className="h-8 w-8 text-brand-green" />
                This Is For You If...
              </h2>
              <ul className="space-y-4">
                {whoItsFor.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-brand-green flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="mb-6 flex items-center gap-3">
                <span className="text-brand-red">✕</span>
                This Is NOT For You If...
              </h2>
              <ul className="space-y-4">
                {whoItsNotFor.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-muted-foreground">
                    <span className="text-brand-red flex-shrink-0">✕</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-padding bg-secondary/30">
        <div className="container-wide">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="mb-4">Frequently Asked Questions</h2>
            <p className="text-lg text-muted-foreground">
              Get answers to common questions about the program
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="space-y-4">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`} className="border border-border/50 rounded-lg px-6 bg-card/70 backdrop-blur-sm">
                  <AccordionTrigger className="text-left hover:no-underline">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* Registration Form */}
      <section id="register" className="section-padding">
        <div className="container-wide">
          <div className="text-center mb-12">
            <h2 className="mb-4">Your Best Year Starts with One Decision</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Join the 2026 Group Coaching Experience and transform your approach to goals, 
              systems, and success.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 items-start max-w-5xl mx-auto">
            {/* Portrait Flier */}
            <div className="hidden lg:block sticky top-24">
              <img 
                src={coachingFlierPortrait} 
                alt="2026 Group Coaching Experience Details"
                className="w-full h-auto rounded-2xl shadow-elegant"
              />
            </div>

            {/* Registration Form */}
            <Card className="border-border/50 bg-card/70 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Register Now</CardTitle>
                <CardDescription>
                  Complete your registration to secure your spot. Limited spaces available.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="reg-name">Full Name *</Label>
                      <Input
                        id="reg-name"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Your full name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reg-email">Email Address *</Label>
                      <Input
                        id="reg-email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="you@example.com"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="reg-phone">Phone Number *</Label>
                      <Input
                        id="reg-phone"
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+234 xxx xxx xxxx"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reg-company">Company (Optional)</Label>
                      <Input
                        id="reg-company"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        placeholder="Your company name"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label>Select Package *</Label>
                    <div className="grid gap-3">
                      {[
                        { value: "standard", label: "Standard - ₦50,000", desc: "Full program access" },
                        { value: "early-bird", label: "Early Bird - ₦40,000", desc: "Save ₦10,000 + bonus call" },
                        { value: "team", label: "Team Package - Contact for pricing", desc: "Up to 10 participants" },
                      ].map((option) => (
                        <label
                          key={option.value}
                          className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                            formData.package === option.value
                              ? "border-primary bg-primary/5"
                              : "border-border/50 hover:border-primary/50"
                          }`}
                        >
                          <input
                            type="radio"
                            name="package"
                            value={option.value}
                            checked={formData.package === option.value}
                            onChange={(e) => setFormData({ ...formData, package: e.target.value })}
                            className="sr-only"
                          />
                          <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            formData.package === option.value ? "border-primary" : "border-muted-foreground"
                          }`}>
                            {formData.package === option.value && (
                              <div className="w-2 h-2 rounded-full bg-primary" />
                            )}
                          </div>
                          <div>
                            <div className="font-medium">{option.label}</div>
                            <div className="text-sm text-muted-foreground">{option.desc}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </div>

                  <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
                    {isSubmitting ? "Processing..." : "YES, I'M READY TO SHIFT"}
                  </Button>

                  <p className="text-center text-sm text-muted-foreground">
                    Have questions?{" "}
                    <a href="/contact" className="text-primary hover:underline">
                      Contact us
                    </a>
                  </p>
                </form>
              </CardContent>
            </Card>

            {/* Portrait Flier - Mobile Only */}
            <div className="lg:hidden">
              <img 
                src={coachingFlierPortrait} 
                alt="2026 Group Coaching Experience Details"
                className="w-full h-auto rounded-2xl shadow-elegant"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 bg-primary text-primary-foreground">
        <div className="container-wide text-center">
          <p className="text-sm uppercase tracking-wider text-primary-foreground/70 mb-2">
            Limited spots available
          </p>
          <h2 className="mb-4">Don't Miss This Opportunity</h2>
          <p className="text-lg text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            The 2026 Group Coaching Experience starts January 20th. Secure your spot today 
            and make 2026 your breakthrough year.
          </p>
          <Button asChild size="lg" variant="secondary" className="group">
            <a href="#register">
              LOCK IN YOUR SPOT NOW
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>
          </Button>
        </div>
      </section>
    </Layout>
  );
};

export default Coaching2026;
