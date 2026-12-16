import { AboutSection } from '@/components/landing/AboutSection';
import { ContactSection } from '@/components/landing/ContactSection';
import { EventsPreviewSection } from '@/components/landing/EventsPreviewSection';
import { Footer } from '@/components/landing/Footer';
import { GallerySection } from '@/components/landing/GallerySection';
import { Header } from '@/components/landing/Header';
import { HeroSection } from '@/components/landing/HeroSection';
import { ServicesSection } from '@/components/landing/ServicesSection';
import { fetchLandingData } from '@/lib/api';

export default async function HomePage() {
  const data = await fetchLandingData();

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Header company={data.company} />
      <main className="flex-1">
        <HeroSection hero={data.activeHero} />
        <AboutSection company={data.company} />
        <ServicesSection services={data.services} />
        <EventsPreviewSection />
        <GallerySection items={data.gallery} />
        <ContactSection company={data.company} />
      </main>
      <Footer company={data.company} />
    </div>
  );
}
