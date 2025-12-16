import { useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const testimonials = [
  {
    quote: "Ultra Shift transformed how we approach strategic planning. Their clarity-first methodology helped us identify blind spots we didn't know existed and create actionable roadmaps.",
    author: "Adebayo Johnson",
    role: "CEO, TechForward Nigeria",
    image: null,
  },
  {
    quote: "The personal coaching sessions with PDot were life-changing. I've gained clarity on my goals and now have the systems to achieve them consistently.",
    author: "Chioma Okonkwo",
    role: "Senior Manager, Multinational Corporation",
    image: null,
  },
  {
    quote: "Their operations advisory work helped us reduce inefficiencies by 40% in just three months. The team is thorough, professional, and genuinely invested in our success.",
    author: "Emmanuel Nwachukwu",
    role: "Operations Director, Manufacturing Ltd",
    image: null,
  },
  {
    quote: "The marriage counselling sessions saved our relationship. We now communicate better and have a stronger foundation than ever before.",
    author: "The Adegokes",
    role: "Clients, Family Services",
    image: null,
  },
];

export function TestimonialsSection() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const next = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prev = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <section className="section-padding bg-secondary/30">
      <div className="container-wide">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="mb-4">What Our Clients Say</h2>
          <p className="text-lg text-muted-foreground">
            Real stories of transformation from businesses and individuals we've had the privilege to serve
          </p>
        </div>

        {/* Testimonial Carousel */}
        <div className="max-w-4xl mx-auto">
          <Card className="border-border/50 bg-card/70 backdrop-blur-sm">
            <CardContent className="p-8 md:p-12">
              <Quote className="h-12 w-12 text-brand-blue/30 mb-6" />
              
              <blockquote className="text-xl md:text-2xl leading-relaxed mb-8 text-foreground">
                "{testimonials[currentIndex].quote}"
              </blockquote>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-lg">{testimonials[currentIndex].author}</p>
                  <p className="text-muted-foreground">{testimonials[currentIndex].role}</p>
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="outline" size="icon" onClick={prev}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" size="icon" onClick={next}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Dots indicator */}
          <div className="flex justify-center gap-2 mt-6">
            {testimonials.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-2 h-2 rounded-full transition-all ${
                  index === currentIndex
                    ? "bg-primary w-6"
                    : "bg-primary/30 hover:bg-primary/50"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
