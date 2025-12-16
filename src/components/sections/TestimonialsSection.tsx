import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

const testimonials = [
  {
    quote: "Ultra Shift transformed how we approach strategic planning. Their clarity-first methodology helped us identify blind spots we didn't know existed and create actionable roadmaps.",
    author: "Adebayo Johnson",
    role: "CEO, TechForward Nigeria",
    rating: 5,
  },
  {
    quote: "The personal coaching sessions with PDot were life-changing. I've gained clarity on my goals and now have the systems to achieve them consistently.",
    author: "Chioma Okonkwo",
    role: "Senior Manager, Multinational Corporation",
    rating: 5,
  },
  {
    quote: "Their operations advisory work helped us reduce inefficiencies by 40% in just three months. The team is thorough, professional, and genuinely invested in our success.",
    author: "Emmanuel Nwachukwu",
    role: "Operations Director, Manufacturing Ltd",
    rating: 5,
  },
  {
    quote: "The marriage counselling sessions saved our relationship. We now communicate better and have a stronger foundation than ever before.",
    author: "The Adegokes",
    role: "Clients, Family Services",
    rating: 5,
  },
];

export function TestimonialsSection() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const next = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    setTimeout(() => setIsAnimating(false), 500);
  };

  const prev = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    setTimeout(() => setIsAnimating(false), 500);
  };

  // Auto-advance
  useEffect(() => {
    const timer = setInterval(next, 8000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="section-padding relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 gradient-mesh opacity-40" />
      
      {/* Decorative elements */}
      <div className="absolute top-20 left-10 w-64 h-64 bg-brand-blue/10 rounded-full blur-[80px] animate-float-slow" />
      <div className="absolute bottom-20 right-10 w-64 h-64 bg-brand-yellow/10 rounded-full blur-[80px] animate-float-slow animate-delay-400" />

      <div className="container-wide relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 opacity-0 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-6">
            <Star className="h-4 w-4 text-brand-yellow fill-brand-yellow" />
            <span className="text-sm font-medium">Client Success Stories</span>
          </div>
          <h2 className="mb-4">What Our Clients Say</h2>
          <p className="text-lg text-muted-foreground">
            Real stories of transformation from businesses and individuals we've had the privilege to serve
          </p>
        </div>

        {/* Testimonial Card */}
        <div className="max-w-4xl mx-auto">
          <div className="relative">
            {/* Main card */}
            <div className="glass-panel rounded-3xl p-8 md:p-12 relative overflow-hidden">
              {/* Quote icon background */}
              <Quote className="absolute top-8 right-8 h-32 w-32 text-brand-blue/5" />
              
              {/* Rating stars */}
              <div className="flex gap-1 mb-6">
                {[...Array(testimonials[currentIndex].rating)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 text-brand-yellow fill-brand-yellow" />
                ))}
              </div>
              
              {/* Quote */}
              <blockquote 
                className={`text-xl md:text-2xl leading-relaxed mb-8 text-foreground transition-all duration-500 ${
                  isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'
                }`}
              >
                "{testimonials[currentIndex].quote}"
              </blockquote>

              {/* Author */}
              <div 
                className={`flex items-center justify-between transition-all duration-500 delay-100 ${
                  isAnimating ? 'opacity-0' : 'opacity-100'
                }`}
              >
                <div className="flex items-center gap-4">
                  {/* Avatar placeholder */}
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-brand-blue/20 to-brand-green/20 flex items-center justify-center border border-border/50">
                    <span className="text-lg font-bold text-foreground/70">
                      {testimonials[currentIndex].author.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-lg">{testimonials[currentIndex].author}</p>
                    <p className="text-muted-foreground">{testimonials[currentIndex].role}</p>
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={prev}
                    className="rounded-full glass-card border-border/50 hover:bg-background/50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="icon" 
                    onClick={next}
                    className="rounded-full glass-card border-border/50 hover:bg-background/50"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Accent bar */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-green via-brand-blue to-brand-yellow" />
            </div>
          </div>

          {/* Progress dots */}
          <div className="flex justify-center gap-3 mt-8">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => {
                  if (!isAnimating) {
                    setIsAnimating(true);
                    setCurrentIndex(index);
                    setTimeout(() => setIsAnimating(false), 500);
                  }
                }}
                className={`h-2 rounded-full transition-all duration-300 ${
                  index === currentIndex
                    ? "bg-brand-blue w-8"
                    : "bg-muted hover:bg-muted-foreground/30 w-2"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}