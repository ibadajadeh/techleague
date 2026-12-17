import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { IntroSection } from "@/components/IntroSection";
import { FeaturesSection } from "@/components/FeaturesSection";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { PlatformPreviewSection } from "@/components/PlatformPreviewSection";
import { CtaSection } from "@/components/CtaSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <IntroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <PlatformPreviewSection />
        <CtaSection />
        <TestimonialsSection />
      </main>
      <Footer />
    </div>
  );
}
