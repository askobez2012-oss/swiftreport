/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { SavingsCalculator } from './components/SavingsCalculator';
import { CaseStudiesSection } from './components/CaseStudiesSection';
import { PricingSection } from './components/PricingSection';
import { FaqSection } from './components/FaqSection';
import { DemoModal, DemoSection } from './components/DemoSection';
import { Footer } from './components/Footer';

export default function App() {
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoPresetNote, setDemoPresetNote] = useState('');

  const handleOpenDemo = (presetNote = '') => {
    if (presetNote) {
      setDemoPresetNote(presetNote);
    }
    setDemoModalOpen(true);
  };

  const handleScrollToCalculator = () => {
    const el = document.getElementById('calculator');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectWithNote = (note: string) => {
    setDemoPresetNote(note);
    const el = document.getElementById('demo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <Navbar onOpenDemo={() => handleOpenDemo()} />

      <main>
        <HeroSection
          onOpenDemo={handleOpenDemo}
          onScrollToCalculator={handleScrollToCalculator}
        />
        <CapabilitiesSection />
        <SavingsCalculator onApplyCalculation={handleSelectWithNote} />
        <CaseStudiesSection />
        <PricingSection onSelectPlan={handleSelectWithNote} />
        <FaqSection onOpenDemo={handleOpenDemo} />
        <DemoSection presetNote={demoPresetNote} />
      </main>

      <Footer />

      <DemoModal
        isOpen={demoModalOpen}
        presetNote={demoPresetNote}
        onClose={() => setDemoModalOpen(false)}
      />
    </div>
  );
}
