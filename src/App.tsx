/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { WorkflowSection } from './components/WorkflowSection';
import { AnalysisWorkspace } from './components/AnalysisWorkspace';
import { ValidationArchitectureSection } from './components/ValidationArchitectureSection';
import { FeaturesShowcaseSection } from './components/FeaturesShowcaseSection';
import { Footer } from './components/Footer';
import { CustomCursor } from './components/CustomCursor';
import { ToastContainer, type ToastMessage } from './components/Toast';
import type { VerifiedAnalysisResult } from './shared/types';

export default function App() {
  const [latestAnalysis, setLatestAnalysis] = useState<VerifiedAnalysisResult | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const handleNotify = useCallback(
    (text: string, variant: ToastMessage['variant'] = 'info') => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev.slice(-2), { id, text, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const handleDismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const scrollToWorkspace = useCallback(() => {
    const el = document.getElementById('workspace');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const scrollToWorkflow = useCallback(() => {
    const el = document.getElementById('how-it-works');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#080E1D] text-[#F5F7FF] flex flex-col">
      <CustomCursor />
      <Navbar onStartAnalyzing={scrollToWorkspace} />
      <main className="flex-1">
        <HeroSection
          onStartBuilding={scrollToWorkspace}
          onExploreWorkflow={scrollToWorkflow}
        />
        <WorkflowSection />
        <AnalysisWorkspace
          onAnalysisChange={setLatestAnalysis}
          onNotify={handleNotify}
        />
        <ValidationArchitectureSection latestAnalysis={latestAnalysis} />
        <FeaturesShowcaseSection onStartAnalyzing={scrollToWorkspace} />
      </main>
      <Footer />
      <ToastContainer toasts={toasts} onDismiss={handleDismissToast} />
    </div>
  );
}
