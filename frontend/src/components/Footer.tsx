import React from 'react';
import { ShieldCheck, Info, Database, Sparkles, Terminal } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-20 border-t border-slate-800 bg-[#060B18]/90 text-slate-400 text-xs">
      {/* Educational & Synthetic Data Disclaimer Banner */}
      <div className="bg-gradient-to-r from-blue-950/60 via-slate-900/80 to-blue-950/60 border-b border-blue-900/30 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-blue-300 font-semibold text-xs">
            <Info className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Dataset & Compliance Disclosure:</span>
          </div>
          <p className="text-slate-300 text-xs leading-relaxed max-w-4xl">
            This project uses synthetic data created for educational and portfolio purposes. The records do not represent real citizen complaints or official government data.
          </p>
          <span className="shrink-0 px-2.5 py-1 text-[11px] font-mono bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-md">
            CivicAI Dataset V2 (30k rows)
          </span>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Col */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
                C
              </div>
              <span className="font-display font-black text-lg tracking-tight text-white">
                Civic<span className="text-cyan-400">AI</span>
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Intelligent multi-model civic grievance classification, priority prediction, department routing, and resolution duration forecasting engine.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" /> 100% Deterministic & Verifiable ML Pipelines
            </div>
          </div>

          {/* ML Architecture */}
          <div>
            <h4 className="font-display font-bold text-slate-200 uppercase tracking-wider text-[11px] mb-3 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> AI Core Capabilities
            </h4>
            <ul className="space-y-2 text-xs">
              <li className="hover:text-slate-200 transition-colors">16-Category Text Classifier (TF-IDF + Calibrated LR)</li>
              <li className="hover:text-slate-200 transition-colors">Multimodal Priority Predictor (Text + Tabular)</li>
              <li className="hover:text-slate-200 transition-colors">Gradient Boosting Resolution Regressor</li>
              <li className="hover:text-slate-200 transition-colors">Sub-5ms Semantic Similarity Vector Index</li>
              <li className="hover:text-slate-200 transition-colors">Explainable Decision Support Reasoner</li>
            </ul>
          </div>

          {/* Dataset Specs */}
          <div>
            <h4 className="font-display font-bold text-slate-200 uppercase tracking-wider text-[11px] mb-3 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-blue-400" /> Dataset Specification
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li><span className="text-slate-300 font-medium">Corpus Size:</span> 30,000 Complaints</li>
              <li><span className="text-slate-300 font-medium">Categories:</span> 16 Major / 57 Subtypes</li>
              <li><span className="text-slate-300 font-medium">Departments:</span> 10 Civic Jurisdictions</li>
              <li><span className="text-slate-300 font-medium">Data Integrity:</span> 0 Nulls, 0 Duplicates</li>
              <li><span className="text-slate-300 font-medium">Splits:</span> 70% Train / 15% Val / 15% Test</li>
            </ul>
          </div>

          {/* Tech Stack */}
          <div>
            <h4 className="font-display font-bold text-slate-200 uppercase tracking-wider text-[11px] mb-3 flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-purple-400" /> Engineering Stack
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {['FastAPI', 'Python 3.12', 'Scikit-Learn', 'Pandas', 'React 18', 'TypeScript', 'TailwindCSS', 'Recharts', 'Vite'].map((tech) => (
                <span key={tech} className="px-2 py-0.5 text-[10px] bg-slate-800/80 text-slate-300 border border-slate-700/60 rounded">
                  {tech}
                </span>
              ))}
            </div>
            <p className="text-[11px] text-slate-400 mt-3">
              Built for production portfolios, research demos, and civic tech innovation.
            </p>
          </div>

        </div>

        <div className="mt-8 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <p>© 2026 CivicAI Platform. Portfolio-Grade Civic Intelligence System.</p>
          <div className="flex items-center gap-4">
            <span className="text-slate-400">Zero Data Leakage Guaranteed</span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-400">RESTful JSON API</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
