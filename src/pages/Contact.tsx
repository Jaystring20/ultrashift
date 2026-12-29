import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Mail, Phone, MapPin, Calendar, Send } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase";

const services = [
  "Strategy Advisory",
  "Operations Advisory",
  "Health Management Consulting",
  "Human Resources Advisory",
  "Branding & Business Development",
  "Digital Transformation",
  "Personal Coaching & Training",
  "Marriage Counselling",
  "2026 Group Coaching",
  "Other",
];

const Contact = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    service: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/submit-enquiry`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_PUBLISHABLE_KEY },
        body: JSON.stringify(formData),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error ?? "Could not send your message. Please try again.");
      }
      toast({
        title: "Message Sent!",
        description: "Thank you for reaching out. We'll get back to you within 24-48 hours.",
      });
    } catch (err) {
      toast({
        title: "Not sent",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
      setIsSubmitting(false);
      return;
    }

    setFormData({
      name: "",
      email: "",
      phone: "",
      company: "",
      service: "",
      message: "",
    });
    setIsSubmitting(false);
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="section-padding relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 bg-gradient-to-br from-secondary/50 via-transparent to-brand-green/5 pointer-events-none" />
        <div className="absolute top-20 right-20 w-72 h-72 bg-brand-blue/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-60 h-60 bg-brand-green/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="container-wide relative">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full glass-card text-sm font-medium mb-6 border border-brand-green/20 animate-fade-in">
              <span className="w-2 h-2 rounded-full bg-brand-green animate-pulse" />
              Get Started
            </div>
            <h1 className="mb-6 animate-fade-in" style={{ animationDelay: "100ms" }}>Get in Touch</h1>
            <p className="text-xl text-muted-foreground leading-relaxed animate-fade-in" style={{ animationDelay: "200ms" }}>
              Ready to shift to clarity and elevate your performance? We'd love to hear from you. 
              Reach out to discuss your challenges and explore how we can help.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Content */}
      <section className="section-padding relative">
        <div className="container-wide">
          <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
            {/* Contact Info */}
            <div className="space-y-6">
              <Card className="glass-card border-border/50 hover:shadow-elegant transition-all duration-300 group">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-brand-blue/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                      <Mail className="h-6 w-6 text-brand-blue" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg mb-1">Email</h4>
                      <a
                        href="mailto:Folucounsellor@gmail.com"
                        className="text-muted-foreground hover:text-brand-blue transition-colors"
                      >
                        Folucounsellor@gmail.com
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-border/50 hover:shadow-elegant transition-all duration-300 group">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-brand-green/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                      <Phone className="h-6 w-6 text-brand-green" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg mb-1">Phone</h4>
                      <a
                        href="tel:+2348035824748"
                        className="text-muted-foreground hover:text-brand-green transition-colors"
                      >
                        +234 803 582 4748
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-border/50 hover:shadow-elegant transition-all duration-300 group">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-brand-red/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                      <MapPin className="h-6 w-6 text-brand-red" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg mb-1">Office</h4>
                      <p className="text-muted-foreground text-sm leading-relaxed">
                        House 16, Road J, Forthright Garden Estate, Magboro, Ogun State, Nigeria
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Calendly Embed Placeholder */}
              <Card className="glass-card border-brand-yellow/30 bg-gradient-to-br from-brand-yellow/5 to-brand-blue/5 hover:shadow-elegant transition-all duration-300">
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-brand-yellow/10 flex items-center justify-center">
                      <Calendar className="h-6 w-6 text-brand-yellow" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Book a Discovery Call</CardTitle>
                      <CardDescription>
                        Schedule a complimentary 30-minute consultation
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full shadow-elegant hover:shadow-brand transition-all duration-300">
                    <a
                      href="https://calendly.com"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Schedule Now
                    </a>
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <Card className="glass-card border-border/50 shadow-elegant">
                <CardHeader className="pb-6">
                  <CardTitle className="text-2xl">Send us a Message</CardTitle>
                  <CardDescription className="text-base">
                    Fill out the form below and we'll get back to you within 24-48 hours.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label htmlFor="name" className="text-sm font-medium">Full Name *</Label>
                        <Input
                          id="name"
                          required
                          value={formData.name}
                          onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                          }
                          placeholder="Your full name"
                          className="h-12 bg-background/50 border-border/50 focus:border-brand-blue transition-colors"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-sm font-medium">Email Address *</Label>
                        <Input
                          id="email"
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) =>
                            setFormData({ ...formData, email: e.target.value })
                          }
                          placeholder="you@example.com"
                          className="h-12 bg-background/50 border-border/50 focus:border-brand-blue transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label htmlFor="phone" className="text-sm font-medium">Phone Number</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) =>
                            setFormData({ ...formData, phone: e.target.value })
                          }
                          placeholder="+234 xxx xxx xxxx"
                          className="h-12 bg-background/50 border-border/50 focus:border-brand-blue transition-colors"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="company" className="text-sm font-medium">Company/Organization</Label>
                        <Input
                          id="company"
                          value={formData.company}
                          onChange={(e) =>
                            setFormData({ ...formData, company: e.target.value })
                          }
                          placeholder="Your company name"
                          className="h-12 bg-background/50 border-border/50 focus:border-brand-blue transition-colors"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="service" className="text-sm font-medium">Service Interest *</Label>
                      <Select
                        value={formData.service}
                        onValueChange={(value) =>
                          setFormData({ ...formData, service: value })
                        }
                      >
                        <SelectTrigger className="h-12 bg-background/50 border-border/50 focus:border-brand-blue">
                          <SelectValue placeholder="Select a service" />
                        </SelectTrigger>
                        <SelectContent className="glass-panel border-border/50">
                          {services.map((service) => (
                            <SelectItem key={service} value={service}>
                              {service}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="message" className="text-sm font-medium">Message *</Label>
                      <Textarea
                        id="message"
                        required
                        rows={5}
                        value={formData.message}
                        onChange={(e) =>
                          setFormData({ ...formData, message: e.target.value })
                        }
                        placeholder="Tell us about your challenges and what you're looking to achieve..."
                        className="bg-background/50 border-border/50 focus:border-brand-blue transition-colors resize-none"
                      />
                    </div>

                    <Button 
                      type="submit" 
                      size="lg" 
                      disabled={isSubmitting} 
                      className="w-full sm:w-auto shadow-elegant hover:shadow-brand transition-all duration-300"
                    >
                      {isSubmitting ? (
                        "Sending..."
                      ) : (
                        <>
                          Send Message
                          <Send className="ml-2 h-4 w-4" />
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Contact;
