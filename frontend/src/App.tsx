import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LandingPage } from './pages/LandingPage';
import { SubmitComplaintPage } from './pages/SubmitComplaintPage';
import { AnalysisResultPage } from './pages/AnalysisResultPage';
import { AnalyticsDashboard } from './pages/AnalyticsDashboard';
import { ComplaintExplorer } from './pages/ComplaintExplorer';
import { ModelDiagnostics } from './pages/ModelDiagnostics';
import { ComplaintAnalyzeResponse, ComplaintAnalyzeRequest } from './types';

export function App() {
  const [activeTab, setActiveTab] = useState<string>('landing');
  const [currentAnalysis, setCurrentAnalysis] = useState<ComplaintAnalyzeResponse | null>(null);
  const [originalFormData, setOriginalFormData] = useState<ComplaintAnalyzeRequest | null>(null);

  const handleAnalysisComplete = (result: ComplaintAnalyzeResponse, formData: ComplaintAnalyzeRequest) => {
    setCurrentAnalysis(result);
    setOriginalFormData(formData);
    setActiveTab('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (tab: string, initialData?: any) => {
    if (tab === 'result' && initialData) {
      setCurrentAnalysis(initialData.analysis);
      setOriginalFormData(initialData.originalInput);
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070D1E] text-slate-100 font-sans selection:bg-blue-600 selection:text-white">
      {/* Top Navigation */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto pt-6">
        {activeTab === 'landing' && (
          <LandingPage onNavigate={handleNavigate} />
        )}

        {activeTab === 'submit' && (
          <SubmitComplaintPage onAnalysisComplete={handleAnalysisComplete} />
        )}

        {activeTab === 'result' && currentAnalysis && originalFormData && (
          <AnalysisResultPage
            analysis={currentAnalysis}
            originalInput={originalFormData}
            onBack={() => setActiveTab('submit')}
            onNavigate={handleNavigate}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsDashboard />
        )}

        {activeTab === 'explorer' && (
          <ComplaintExplorer />
        )}

        {activeTab === 'models' && (
          <ModelDiagnostics />
        )}
      </main>

      {/* Footer with Mandatory Disclaimer */}
      <Footer />
    </div>
  );
}

export default App;
