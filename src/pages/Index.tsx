import { Layout } from "@/components/layout/Layout";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutPreviewSection } from "@/components/sections/AboutPreviewSection";
import { PillarsSection } from "@/components/sections/PillarsSection";
import { ValuesSection } from "@/components/sections/ValuesSection";
import { FeaturedProgramSection } from "@/components/sections/FeaturedProgramSection";
import { TestimonialsSection } from "@/components/sections/TestimonialsSection";
import { CTASection } from "@/components/sections/CTASection";

const Index = () => {
  return (
    <Layout>
      <HeroSection />
      <AboutPreviewSection />
      <PillarsSection />
      <ValuesSection />
      <FeaturedProgramSection />
      <TestimonialsSection />
      <CTASection />
    </Layout>
  );
};

export default Index;
