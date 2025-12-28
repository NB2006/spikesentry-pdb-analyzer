
import React, { useState, useCallback } from 'react';
import { SpikePDBProcessor } from './services/pdbProcessor';
import { SpikeFeatureExtractor } from './services/featureExtractor';
import { ImmuneEscapeRiskPredictor } from './services/riskPredictor';
import { generateAISummary } from './services/geminiService';
import { AnalysisResults } from './types';
import RiskDashboard from './components/RiskDashboard';

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<AnalysisResults | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const text = await file.text();
      
      const processor = new SpikePDBProcessor();
      const success = await processor.parse(text);
      
      if (!success) {
        throw new Error("Could not parse PDB file. Ensure it is a valid Protein Data Bank format file.");
      }

      const extractor = new SpikeFeatureExtractor();
      const features = extractor.extractAll(processor);

      const predictor = new ImmuneEscapeRiskPredictor();
      const riskAssessment = predictor.assess(features);

      const initialResults: AnalysisResults = {
        filename: file.name,
        features,
        riskAssessment
      };

      const aiSummary = await generateAISummary(initialResults);
      setResults({ ...initialResults, aiSummary });

    } catch (err: any) {
      setError(err.message || "An error occurred during analysis.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="bg-slate-900 text-white py-8 shadow-lg">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-500 rounded-lg shadow-inner">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">SpikeSentry PDB Analyzer</h1>
              <p className="text-slate-400 mt-1 font-medium">SARS-CoV-2 Immune Escape Risk Evaluation</p>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 mt-8 max-w-5xl">
        {/* Upload Section */}
        <section className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm transition-all hover:shadow-md mb-8">
          <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl py-12 px-6 bg-slate-50">
            <input
              type="file"
              accept=".pdb"
              onChange={handleFileUpload}
              className="hidden"
              id="pdb-upload"
              disabled={loading}
            />
            <label
              htmlFor="pdb-upload"
              className={`cursor-pointer bg-slate-900 text-white px-8 py-3 rounded-full font-semibold shadow-md transition-all hover:bg-slate-800 active:scale-95 flex items-center gap-2 ${loading ? 'opacity-50 pointer-events-none' : ''}`}
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyzing Variant...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  Upload PDB Structure
                </>
              )}
            </label>
            <p className="mt-4 text-slate-500 text-sm">Select a .pdb file to start computational risk assessment</p>
          </div>
        </section>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-8 flex items-center gap-3">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="font-medium">{error}</p>
          </div>
        )}

        {results && (
          <div className="space-y-8 animate-in fade-in duration-700">
            {/* Summary Banner */}
            <div className={`p-8 rounded-2xl shadow-sm border-l-8 ${
              results.riskAssessment.risk_level === 'High Risk' ? 'bg-red-50 border-red-500 text-red-900' :
              results.riskAssessment.risk_level === 'Medium Risk' ? 'bg-amber-50 border-amber-500 text-amber-900' :
              'bg-emerald-50 border-emerald-500 text-emerald-900'
            }`}>
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-sm font-bold uppercase tracking-wider opacity-70 mb-1">Variant Assessment</h2>
                  <div className="text-4xl font-black mb-2">{results.riskAssessment.risk_level}</div>
                  <p className="text-lg opacity-80 font-medium">Confidence Score: {(results.riskAssessment.total_risk_score * 100).toFixed(1)}%</p>
                </div>
                <div className="hidden md:block">
                  <span className="text-xs font-mono opacity-50">FILE: {results.filename}</span>
                </div>
              </div>
            </div>

            {/* Visual Dashboard */}
            <RiskDashboard assessment={results.riskAssessment} />

            {/* AI Summary */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-800">
                <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                Strategic AI Analysis
              </h3>
              <div className="prose prose-slate max-w-none text-slate-600 leading-relaxed whitespace-pre-wrap">
                {results.aiSummary}
              </div>
            </div>

            {/* Details Table */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <h3 className="text-xl font-bold mb-6 text-slate-800">Analytical Findings</h3>
              <ul className="space-y-4">
                {results.riskAssessment.key_findings.map((finding, idx) => (
                  <li key={idx} className="flex items-start gap-4 p-4 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
                      {idx + 1}
                    </span>
                    <p className="text-slate-700 font-medium pt-1">{finding}</p>
                  </li>
                ))}
                {results.riskAssessment.key_findings.length === 0 && (
                  <li className="text-slate-400 italic text-center py-4">No critical deviations detected.</li>
                )}
              </ul>
            </div>
          </div>
        )}
      </main>

      {/* Footer Info */}
      <footer className="container mx-auto px-4 mt-12 max-w-5xl text-center text-slate-400 text-sm">
        <p>© 2024 SpikeSentry analytical platform. Based on SARS-CoV-2 Wuhan-Hu-1 reference sequence (NC_045512.2).</p>
      </footer>
    </div>
  );
};

export default App;
