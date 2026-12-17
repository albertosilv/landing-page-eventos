import { AboutSection } from '@/components/landing/AboutSection';
import { ContactSection } from '@/components/landing/ContactSection';
import { EventsSection } from '@/components/landing/EventsSection';
import { Footer } from '@/components/landing/Footer';
import { GallerySection } from '@/components/landing/GallerySection';
import { Header } from '@/components/landing/Header';
import { HeroSection } from '@/components/landing/HeroSection';
import { ServicesSection } from '@/components/landing/ServicesSection';
import { SocialMediaSection } from '@/components/landing/SocialMediaSection';
import {
  fetchInstagramFeed,
  fetchLandingData,
  fetchUpcomingEvents,
  fetchYouTubeFeed,
} from '@/lib/api';

export default async function HomePage() {
  const [data, eventsData, youtubeFeed, instagramFeed] = await Promise.all([
    fetchLandingData(),
    fetchUpcomingEvents(),
    fetchYouTubeFeed(),
    fetchInstagramFeed(),
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Header company={data.company} />
      <main className="flex-1">
        <HeroSection hero={data.activeHero} />
        <AboutSection company={data.company} />
        <ServicesSection services={data.services} />
        <EventsSection
          initialEvents={eventsData.events}
          categories={eventsData.categories}
          publicCalendarUrl={eventsData.publicCalendarUrl}
        />
        <GallerySection items={data.gallery} />
        <SocialMediaSection youtube={youtubeFeed} instagram={instagramFeed} />
        <ContactSection company={data.company} />
      </main>
      <Footer company={data.company} />
    </div>
  );
}
