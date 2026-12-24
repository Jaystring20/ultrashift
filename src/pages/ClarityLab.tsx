import { useEffect, useState } from "react";
import { loadPaymentSettings, naira, type PaymentSettings } from "@/lib/clarity/settings";
import { loadPublicProgrammes, type PublicProgramme } from "@/lib/clarity/admin";
import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/layout/Layout";
import {
  CheckCircle2,
  Compass,
  ClipboardCheck,
  GitBranch,
  Rocket,
  MessageSquare,
  Layers,
  ArrowRight,
  Sparkles,
  Users,
  Clock,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import dotunImage from "@/assets/dotun-oyawoye.jpeg";
import clarityFlier from "@/assets/clarity-lab-flier.jpg";

const CLARITY_LAB_FORM_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbyWEMrhZb4Ik3_wie0WUzbINDPfCfKNzOziwRl54LY1aR7pNP7kp6ET6gffOuhQnCc/exec";

const learnings = [
  {
    icon: Compass,
    title: "Vision & Direction Mapping",
    description:
      "Translate scattered ambitions into a clear, written direction you can act on this quarter.",
  },
  {
    icon: ClipboardCheck,
    title: "Personal Clarity Audit",
    description:
      "A guided diagnostic to surface the noise, blockers and blind spots quietly slowing you down.",
  },
  {
    icon: GitBranch,
    title: "Decision-Making Frameworks",
    description:
      "Stop second-guessing. Make confident calls using simple, repeatable decision models.",
  },
  {
    icon: Rocket,
    title: "Execution & Productivity Systems",
    description:
      "Move from intention to output with weekly operating rhythms that actually stick.",
  },
  {
    icon: MessageSquare,
    title: "Communication & Articulation",
    description:
      "Say what you mean — clearly, calmly, and persuasively — in rooms that matter.",
  },
  {
    icon: Layers,
    title: "The C.O.A.R.D.E. Clarity Framework",
    description:
      "Dotun's signature framework for organising your inner world and outer game.",
  },
];

const focusAreas = [
  "Career",
  "Business",
  "Relationships",
  "Purpose & Direction",
  "Productivity",
  "Decision Making",
  "Leadership",
];

const outcomes = [
  "A written, honest map of where you are and where you're going",
  "A decision-making operating system you can trust under pressure",
  "A weekly execution rhythm that compounds momentum",
  "Stronger presence and articulation in the rooms you care about",
  "Personal clarity rituals you keep long after the cohort ends",
];

const faqs = [
  {
    q: "Who is Clarity Lab really for?",
    a: "Professionals, founders, leaders and ambitious individuals navigating a season of noise — anyone tired of being busy without being clear.",
  },
  {
    q: "How is the program structured?",
    a: "Four weeks of live group coaching with Dotun, paired with personalised workout sessions so the frameworks land in your actual life and work.",
  },
  {
    q: "How much time should I commit weekly?",
    a: "Plan for roughly 2–3 hours per week: one live session, one personal workout, and short reflection prompts in between.",
  },
  {
    q: "What does it cost and how do I pay?",
    a: "Prices are on the programmes page, and any discount code is entered at checkout. Payment details are shown at checkout, and your seat is confirmed once payment is received.",
  },
  {
    q: "Is this only for people in Nigeria?",
    a: "No. Sessions run virtually so you can join from anywhere — bring your laptop and a willingness to be honest with yourself.",
  },
];

const registrationSchema = z.object({
  fullName: z.string().trim().min(2, "Please share your full name").max(120),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().min(7, "Enter a valid phone number").max(30),
  city: z.string().trim().min(2, "City or location is required").max(120),
  occupation: z.string().trim().min(2, "Occupation is required").max(160),
  whyJoin: z.string().trim().min(10, "A sentence or two helps us prepare").max(1000),
  focusAreas: z.array(z.string()).min(1, "Pick at least one area"),
  otherFocus: z.string().trim().max(160).optional(),
  expectations: z.string().trim().min(10, "Tell us what success looks like").max(1000),
});

const ClarityLab = () => {
  const [payment, setPayment] = useState<PaymentSettings | null>(null);
  const [programmes, setProgrammes] = useState<PublicProgramme[]>([]);
  // Once a programme is published, every register button leads to the programme checkout path.
  const hasProgrammes = programmes.length > 0;
  const registerHref = hasProgrammes ? "/clarity-lab/programmes" : "#register";
  useEffect(() => {
    loadPaymentSettings().then(setPayment).catch(() => setPayment(null));
    loadPublicProgrammes().then(setProgrammes).catch(() => setProgrammes([]));
  }, []);
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [includeOther, setIncludeOther] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    const payload = {
      fullName: String(data.get("fullName") ?? ""),
      email: String(data.get("email") ?? ""),
      phone: String(data.get("phone") ?? ""),
      city: String(data.get("city") ?? ""),
      occupation: String(data.get("occupation") ?? ""),
      whyJoin: String(data.get("whyJoin") ?? ""),
      focusAreas: selectedAreas,
      otherFocus: includeOther ? String(data.get("otherFocus") ?? "") : undefined,
      expectations: String(data.get("expectations") ?? ""),
    };

    const result = registrationSchema.safeParse(payload);
    if (!result.success) {
      toast({
        title: "Please review the form",
        description: result.error.issues[0]?.message ?? "Some fields need attention.",
        variant: "destructive",
      });
      return;
    }

    if (!CLARITY_LAB_FORM_ENDPOINT) {
      toast({
        title: "Registration received locally",
        description:
          "The submission endpoint isn't wired up yet. Please share the Google Apps Script URL so we can route registrations.",
      });
      return;
    }

    setSubmitting(true);
    try {
      await fetch(CLARITY_LAB_FORM_ENDPOINT, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ program: "Clarity Lab", ...result.data }),
      });
      toast({
        title: "You're in 🎉",
        description: "We've received your details. Check your email for next steps.",
      });
      form.reset();
      setSelectedAreas([]);
      setIncludeOther(false);
    } catch (err) {
      toast({
        title: "Something went wrong",
        description: "Please try again or reach out on email.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const toggleArea = (area: string, checked: boolean) => {
    setSelectedAreas((prev) =>
      checked ? [...prev, area] : prev.filter((a) => a !== area)
    );
  };

  return (
    <Layout>
      <Helmet>
        <title>Clarity Lab with Dotun Oyawoye | Ultrashift</title>
        <meta
          name="description"
          content="A 4-week group coaching experience to help you gain clarity in vision, communication, execution and decision-making. Hosted by Dotun Oyawoye."
        />
        <link rel="canonical" href="https://ultrashift.lovable.app/clarity-lab" />
        <meta property="og:title" content="Clarity Lab with Dotun Oyawoye" />
        <meta
          property="og:description"
          content="Gain Clarity. Build Momentum. Design Your Best Life. A 4-week group coaching experience by Ultrashift."
        />
        <meta property="og:url" content="https://ultrashift.lovable.app/clarity-lab" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Course",
            name: "Clarity Lab",
            description:
              "A 4-week group coaching experience to gain clarity in vision, communication, execution and decision-making.",
            provider: {
              "@type": "Organization",
              name: "Ultrashift Limited",
              sameAs: "https://ultrashift.lovable.app",
            },
            instructor: { "@type": "Person", name: "Dotun Oyawoye" },
            ...(programmes[0]
              ? { offers: { "@type": "Offer", price: String(programmes[0].price), priceCurrency: "NGN" } }
              : {}),
          })}
        </script>
      </Helmet>

      {/* HERO */}
      <section className="relative overflow-hidden pt-32 pb-20 md:pt-40 md:pb-28">
        <div className="absolute inset-0 gradient-mesh opacity-40 pointer-events-none" />
        <div className="absolute top-20 -left-20 w-96 h-96 bg-brand-blue/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-brand-yellow/20 rounded-full blur-[120px]" />

        <div className="container-wide relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card border border-brand-yellow/30 mb-6">
                <Sparkles className="h-4 w-4 text-brand-yellow" />
                <span className="text-sm font-semibold uppercase tracking-wider">
                  Ultrashift Limited Presents
                </span>
              </div>

              <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.05] mb-6">
                Clarity Lab
                <span className="block text-2xl md:text-3xl font-medium text-muted-foreground mt-4">
                  with Dotun Oyawoye
                </span>
              </h1>

              <p className="text-xl md:text-2xl leading-relaxed mb-8 max-w-xl">
                <span className="font-semibold text-foreground">Gain Clarity.</span>{" "}
                <span className="font-semibold text-foreground">Build Momentum.</span>{" "}
                <span className="bg-gradient-to-r from-brand-blue to-brand-green bg-clip-text text-transparent font-semibold">
                  Design Your Best Life.
                </span>
              </p>

              <p className="text-base md:text-lg text-muted-foreground mb-10 max-w-xl leading-relaxed">
                A 4-week group coaching experience with personalised workout sessions —
                designed to move you from confusion to structure in vision, communication,
                execution and decision-making.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-10">
                <Button asChild size="lg" className="group shadow-elegant hover:shadow-brand">
                  <a href={registerHref}>
                    Register Now
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </a>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href="#learn">See What You'll Learn</a>
                </Button>
              </div>

              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="h-4 w-4 text-brand-blue" />
                  4 weeks · live + personalised
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="h-4 w-4 text-brand-green" />
                  Limited cohort
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-br from-brand-blue/30 to-brand-yellow/30 rounded-3xl blur-2xl" />
              <img
                src={clarityFlier}
                alt="Clarity Lab with Dotun Oyawoye — Gain Clarity. Build Momentum. Design Your Best Life."
                className="relative w-full h-auto rounded-2xl shadow-elegant"
              />
            </div>
          </div>
        </div>
      </section>

      {/* PROMISE */}
      <section className="section-padding">
        <div className="container-wide">
          <div className="max-w-3xl mx-auto text-center">
            <Badge variant="secondary" className="mb-6">The Promise</Badge>
            <h2 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">
              From scattered to structured — in four focused weeks.
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Clarity Lab is built for the season when you're doing a lot but feeling unclear —
              when the calendar is full but the direction is fuzzy. Through practical frameworks,
              honest coaching and personalised workouts, you'll build the personal operating system
              that turns intention into traction.
            </p>
          </div>
        </div>
      </section>

      {/* WHAT YOU'LL LEARN */}
      <section id="learn" className="section-padding bg-secondary/30">
        <div className="container-wide">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <Badge variant="secondary" className="mb-4">What You'll Learn</Badge>
            <h2 className="text-3xl md:text-5xl font-bold leading-tight">
              Six anchors. One clear life.
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {learnings.map((item) => {
              const Icon = item.icon;
              return (
                <Card
                  key={item.title}
                  className="group border-border/50 hover:border-brand-blue/40 hover:shadow-elegant transition-all duration-300"
                >
                  <CardContent className="p-8">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-blue/15 to-brand-green/15 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                      <Icon className="h-6 w-6 text-brand-blue" />
                    </div>
                    <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {item.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* PROGRAM DESIGN */}
      <section className="section-padding">
        <div className="container-wide">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <Badge variant="secondary" className="mb-4">How It Works</Badge>
              <h2 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">
                Four weeks. Live cohort. Personalised workouts.
              </h2>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                Each week pairs a live group session with a personal workout — so the frameworks
                don't stay theoretical. You apply them to your real career, business and
                relationships in real time.
              </p>

              <ul className="space-y-4">
                {[
                  "Weekly live group coaching with Dotun",
                  "Personalised workout sessions for your own context",
                  "Frameworks, prompts and worksheets you keep",
                  "Peer accountability inside a focused cohort",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-brand-green mt-1 flex-shrink-0" />
                    <span className="text-base leading-relaxed">{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Card className="border-border/50 shadow-elegant">
              <CardContent className="p-8 md:p-10">
                <h3 className="text-2xl font-bold mb-6">By the end, you'll have…</h3>
                <ul className="space-y-4">
                  {outcomes.map((line) => (
                    <li key={line} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full bg-brand-yellow/20 flex items-center justify-center mt-0.5 flex-shrink-0">
                        <CheckCircle2 className="h-4 w-4 text-brand-yellow" />
                      </div>
                      <span className="text-base leading-relaxed">{line}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* GUIDE */}
      <section className="section-padding bg-secondary/30">
        <div className="container-wide">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="relative order-2 lg:order-1">
              <div className="absolute -inset-3 bg-gradient-to-br from-brand-blue/30 to-brand-green/30 rounded-3xl blur-xl" />
              <img
                src={dotunImage}
                alt="Dotun Oyawoye, Founder of Ultrashift Limited"
                className="relative rounded-2xl w-full h-auto shadow-elegant"
              />
            </div>
            <div className="order-1 lg:order-2">
              <Badge variant="secondary" className="mb-4">Your Guide</Badge>
              <h2 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">
                Dotun Oyawoye
              </h2>
              <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
                Founder & CEO of Ultrashift Limited, Dotun has spent his career helping
                professionals, founders and teams trade busyness for clarity. Clarity Lab
                distils his work into a focused, four-week container — sharp frameworks,
                honest conversations, and the kind of accountability that actually moves you.
              </p>
              <p className="text-lg text-muted-foreground leading-relaxed">
                You're not joining a webinar. You're stepping into a room with a coach who
                will see you, challenge you, and help you design your best life on purpose.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* INVESTMENT */}
      <section className="section-padding">
        <div className="container-wide">
          <div className="max-w-2xl mx-auto text-center mb-10">
            <Badge variant="secondary" className="mb-4">Investment</Badge>
            <h2 className="text-3xl md:text-5xl font-bold leading-tight">
              One seat. One transformation.
            </h2>
          </div>

          <Card className="max-w-2xl mx-auto border-2 border-brand-blue/40 shadow-elegant overflow-hidden">
            <div className="h-1.5 bg-gradient-to-r from-brand-green via-brand-blue to-brand-yellow" />
            <CardContent className="p-10 md:p-12 text-center">
              <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">
                Clarity Lab Cohort
              </p>
              <div className="flex items-baseline justify-center gap-2 mb-6">
                <span className="text-5xl md:text-6xl font-bold">{naira(payment?.price_ngn)}</span>
              </div>
              <ul className="text-left space-y-3 mb-8 max-w-md mx-auto">
                {[
                  "4 weeks of live group coaching",
                  "Personalised workout sessions",
                  "Frameworks, prompts and worksheets",
                  "Cohort community + accountability",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-brand-green mt-0.5 flex-shrink-0" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
              <Button asChild size="lg" className="w-full sm:w-auto shadow-elegant hover:shadow-brand">
                <a href={registerHref}>
                  Secure Your Seat
                  <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
              <p className="text-sm text-muted-foreground mt-4">Limited slots available</p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-padding bg-secondary/30">
        <div className="container-wide">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <Badge variant="secondary" className="mb-4">FAQ</Badge>
              <h2 className="text-3xl md:text-5xl font-bold leading-tight">
                Questions before you commit
              </h2>
            </div>
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, i) => (
                <AccordionItem key={faq.q} value={`item-${i}`}>
                  <AccordionTrigger className="text-left text-lg font-semibold">
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* REGISTRATION */}
      <section id="register" className="section-padding">
        <div className="container-wide">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <Badge variant="secondary" className="mb-4">Register</Badge>
              <h2 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
                Claim your seat in Clarity Lab
              </h2>
              <p className="text-lg text-muted-foreground">
                Fill the form below. We'll confirm your seat once payment is received.
              </p>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
              {/* Form */}
              <Card className="lg:col-span-2 border-border/50 shadow-elegant">
                <CardContent className="p-8 md:p-10">
                  {hasProgrammes && (
                    <div className="mb-8 space-y-3 text-center">
                      <p>Programmes are open. Choose yours to register, then pay by bank transfer at checkout, where you can enter a discount code.</p>
                      <Button asChild size="lg">
                        <a href="/clarity-lab/programmes">Choose a programme</a>
                      </Button>
                    </div>
                  )}
                  <form onSubmit={handleSubmit} className="space-y-6" hidden={hasProgrammes}>
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name *</Label>
                      <Input id="fullName" name="fullName" required maxLength={120} />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address *</Label>
                        <Input id="email" name="email" type="email" required maxLength={255} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number *</Label>
                        <Input id="phone" name="phone" type="tel" required maxLength={30} />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city">City / Location *</Label>
                        <Input id="city" name="city" required maxLength={120} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="occupation">Occupation / Profession *</Label>
                        <Input id="occupation" name="occupation" required maxLength={160} />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="whyJoin">Why are you interested in joining Clarity Lab? *</Label>
                      <Textarea id="whyJoin" name="whyJoin" rows={3} required maxLength={1000} />
                    </div>

                    <div className="space-y-3">
                      <Label>What area of your life currently needs the most clarity? *</Label>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {focusAreas.map((area) => (
                          <label
                            key={area}
                            className="flex items-center gap-3 px-4 py-3 rounded-lg border border-border/60 hover:border-brand-blue/50 cursor-pointer transition-colors"
                          >
                            <Checkbox
                              checked={selectedAreas.includes(area)}
                              onCheckedChange={(c) => toggleArea(area, Boolean(c))}
                            />
                            <span className="text-sm">{area}</span>
                          </label>
                        ))}
                        <label className="flex items-center gap-3 px-4 py-3 rounded-lg border border-border/60 hover:border-brand-blue/50 cursor-pointer transition-colors">
                          <Checkbox
                            checked={includeOther}
                            onCheckedChange={(c) => setIncludeOther(Boolean(c))}
                          />
                          <span className="text-sm">Other</span>
                        </label>
                      </div>
                      {includeOther && (
                        <Input
                          name="otherFocus"
                          placeholder="Tell us more"
                          maxLength={160}
                          className="mt-2"
                        />
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="expectations">What do you hope to achieve from this course? *</Label>
                      <Textarea id="expectations" name="expectations" rows={3} required maxLength={1000} />
                    </div>

                    <Button type="submit" size="lg" className="w-full shadow-elegant hover:shadow-brand" disabled={submitting}>
                      {submitting ? "Submitting..." : "Register Now"}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Payment info */}
              <Card className="border-border/50 bg-gradient-to-br from-brand-blue/5 to-brand-yellow/5 h-fit">
                <CardContent className="p-8">
                  <h3 className="text-xl font-bold mb-2">Payment Details</h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    Transfer {naira(payment?.price_ngn)} to the account below and submit the form. We'll confirm
                    your seat within 24 hours.
                  </p>
                  <dl className="space-y-4 text-sm">
                    <div>
                      <dt className="text-muted-foreground">Bank</dt>
                      <dd className="font-semibold">{payment?.bank ?? "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Account Name</dt>
                      <dd className="font-semibold">{payment?.account_name ?? "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Account Number</dt>
                      <dd className="font-semibold tracking-wider text-base">{payment?.account_number ?? "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Amount</dt>
                      <dd className="font-semibold text-base">{naira(payment?.price_ngn)}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default ClarityLab;