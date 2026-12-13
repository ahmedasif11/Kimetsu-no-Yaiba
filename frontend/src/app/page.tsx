'use client';

import GuestGuard from '@/components/auth/guest-guard';
import Header from '@/components/landing/header';
import HeroSection from '@/components/landing/hero-section';
import HowItWorks from '@/components/landing/how-it-works';
import PathCards from '@/components/landing/path-cards';
import Leaderboard from '@/components/landing/leaderboard';
import FinalCTA from '@/components/landing/final-cta';
import Footer from '@/components/landing/footer';
import { ThemeProvider } from '@/components/shared/theme-provider';

export default function Home() {
  return (
    <ThemeProvider>
      <GuestGuard>
        <main className="relative min-h-screen">
          <Header />
          <HeroSection />
          <HowItWorks />
          <PathCards />
          <Leaderboard />
          <FinalCTA />
          <Footer />
        </main>
      </GuestGuard>
    </ThemeProvider>
  );
}
