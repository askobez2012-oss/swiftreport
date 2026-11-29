import { useEffect, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ResultsSection } from './components/ResultsSection';
import { ServicesSection } from './components/ServicesSection';
import { SERVICE_MODULES } from './data/landingData';

export default function App() {
  const [selectedService, setSelectedService] = useState(SERVICE_MODULES[0].title);
  const [prefilledMessage, setPrefilledMessage] = useState('');
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleQuotaExceeded = () => {
      setQuotaExceeded(true);
    };
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => {
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    };
  }, []);

  const scrollToContact = () => {
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 350);
  };

  const handleSelectService = (serviceTitle: string, prefillNote?: string) => {
    setSelectedService(serviceTitle);
    if (prefillNote) {
      setPrefilledMessage(prefillNote);
    }
    scrollToContact();
  };

  return (
    <div className="min-h-screen bg-[#090A0D] text-[#F4F5F7]">
      {quotaExceeded && (
        <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-950 underline hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <Header onRequestDemo={scrollToContact} />
      <main>
        <HeroSection onStartTrial={scrollToContact} />
        <AboutSection />
        <ServicesSection onSelectService={handleSelectService} />
        <ResultsSection />
        <ContactSection
          selectedService={selectedService}
          prefilledMessage={prefilledMessage}
          nameInputRef={nameInputRef}
        />
      </main>
      <Footer />
    </div>
  );
}
