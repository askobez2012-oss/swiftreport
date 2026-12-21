import { useEffect, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { Navbar } from "./components/Navbar";
import { HeroSection } from "./components/HeroSection";
import { CapabilitiesSection } from "./components/CapabilitiesSection";
import { SavingsCalculator } from "./components/SavingsCalculator";
import { CaseStudiesSection } from "./components/CaseStudiesSection";
import { CsvAnalyzer } from "./components/CsvAnalyzer";
import { PricingSection } from "./components/PricingSection";
import { FaqSection } from "./components/FaqSection";
import { DemoModal, DemoSection, type CalculatorValues } from "./components/DemoSection";
import { Footer } from "./components/Footer";
import { PageEnhancements } from "./components/PageEnhancements";
import { PreferencesProvider, usePreferences } from "./preferences";
import { AuthProvider, useAuth } from "./auth";
import { AuthModal } from "./components/AuthModal";
import { AccountPanel } from "./components/AccountPanel";
import { AiAssistantWidget } from "./components/AiAssistantWidget";

function AuthNoticeBanner() {
  const { language } = usePreferences();
  const { authNotice, dismissAuthNotice } = useAuth();

  useEffect(() => {
    if (!authNotice) return;
    const timer = window.setTimeout(dismissAuthNotice, 7000);
    return () => window.clearTimeout(timer);
  }, [authNotice, dismissAuthNotice]);

  if (!authNotice) return null;

  const en = language === "en";
  const linkedName = authNotice.linkedProvider === "github" ? "GitHub" : "Google";
  const providerList = authNotice.providers
    .map((p) => (p === "google" ? "Google" : p === "github" ? "GitHub" : en ? "Email" : "Email"))
    .join(" + ");

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-[85] flex max-w-md items-start gap-3 rounded-xl border border-emerald-500/35 bg-surface px-4 py-3 text-sm text-primary shadow-2xl"
    >
      <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-positive" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">
          {en ? `${linkedName} linked to your account` : `${linkedName} прив’язано до вашого акаунта`}
        </p>
        <p className="mt-0.5 text-xs text-secondary">
          {en
            ? `Active sign-in methods: ${providerList || linkedName}.`
            : `Активні способи входу: ${providerList || linkedName}.`}
        </p>
      </div>
      <button
        type="button"
        onClick={dismissAuthNotice}
        aria-label={en ? "Dismiss notification" : "Закрити сповіщення"}
        className="rounded-md p-1 text-muted hover:bg-surface-alt hover:text-primary"
      >
        <X size={15} aria-hidden="true" />
      </button>
    </div>
  );
}

function LandingPage() {
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoPresetNote, setDemoPresetNote] = useState("");
  const [calculator, setCalculator] = useState<CalculatorValues | undefined>();
  const [authOpen, setAuthOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const openDemo = (note = "") => {
    if (note) setDemoPresetNote(note);
    setDemoModalOpen(true);
  };
  const scrollCalculator = () => document.getElementById("calculator")?.scrollIntoView({ behavior: "smooth" });
  const selectNote = (note: string, values?: CalculatorValues) => {
    setCalculator(values);
    setDemoPresetNote(note);
    document.getElementById("demo")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-page text-primary">
      <Navbar
        onOpenDemo={() => openDemo()}
        onOpenAuth={() => setAuthOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
      />
      <main>
        <HeroSection onOpenDemo={openDemo} onScrollToCalculator={scrollCalculator} />
        <CapabilitiesSection />
        <SavingsCalculator onApplyCalculation={selectNote} />
        <CaseStudiesSection />
        <CsvAnalyzer />
        <PricingSection onSelectPlan={selectNote} />
        <FaqSection onOpenDemo={openDemo} />
        <DemoSection presetNote={demoPresetNote} onOpenDemo={() => openDemo()} />
      </main>
      <Footer />
      <DemoModal isOpen={demoModalOpen} presetNote={demoPresetNote} calculator={calculator} onClose={() => setDemoModalOpen(false)} />
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      <AccountPanel isOpen={accountOpen} onClose={() => setAccountOpen(false)} />
      <AuthNoticeBanner />
      <PageEnhancements />
      <AiAssistantWidget />
    </div>
  );
}

export default function App() {
  return (
    <PreferencesProvider>
      <AuthProvider>
        <LandingPage />
      </AuthProvider>
    </PreferencesProvider>
  );
}
