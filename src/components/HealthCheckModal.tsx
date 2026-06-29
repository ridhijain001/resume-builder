import React, { useState } from 'react';
import { 
  X, Sparkles, Check, AlertCircle, Award, 
  TrendingUp, RefreshCw, HelpCircle, ArrowRight, CheckCircle2 
} from 'lucide-react';
import { ResumeData, HealthCheckResponse } from '../types';

interface HealthCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  resumeData: ResumeData;
  onApplySummaryRewrite: (newSummary: string) => void;
  onApplyExperienceRewrite: (expId: string, newDescription: string) => void;
  token: string | null;
}

export default function HealthCheckModal({ 
  isOpen, 
  onClose, 
  resumeData, 
  onApplySummaryRewrite, 
  onApplyExperienceRewrite,
  token 
}: HealthCheckModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<HealthCheckResponse | null>(null);
  const [appliedSummary, setAppliedSummary] = useState(false);
  const [appliedExperiences, setAppliedExperiences] = useState<Record<string, boolean>>({});
  const [loadingTipIndex, setLoadingTipIndex] = useState(0);

  const loadingTips = [
    "Analyzing your professional summary structure...",
    "Scanning work descriptions for high-impact action verbs...",
    "Checking for quantifiable metrics and business achievements...",
    "Evaluating formatting standards and industry alignment...",
    "Crafting personalized and actionable improvement feedback...",
    "Polishing alternative descriptions for maximum recruiting impact..."
  ];

  // Rotate loading tips
  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setLoadingTipIndex((prev) => (prev + 1) % loadingTips.length);
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [loading]);

  if (!isOpen) return null;

  const runHealthCheck = async () => {
    setLoading(true);
    setError(null);
    setAppliedSummary(false);
    setAppliedExperiences({});

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch('/api/resume/health-check', {
        method: 'POST',
        headers,
        body: JSON.stringify(resumeData)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to analyze resume (Status ${response.status})`);
      }

      const data: HealthCheckResponse = await response.json();
      setReport(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred during analysis.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplySummary = (text: string) => {
    onApplySummaryRewrite(text);
    setAppliedSummary(true);
    setTimeout(() => setAppliedSummary(false), 3000);
  };

  const handleApplyExperience = (id: string, text: string) => {
    onApplyExperienceRewrite(id, text);
    setAppliedExperiences(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setAppliedExperiences(prev => ({ ...prev, [id]: false }));
    }, 3000);
  };

  // Helper to get score styling
  const getScoreColor = (score: number) => {
    if (score >= 85) return { text: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200', circle: 'stroke-emerald-500' };
    if (score >= 70) return { text: 'text-amber-600', bg: 'bg-amber-50 border-amber-200', circle: 'stroke-amber-500' };
    return { text: 'text-red-600', bg: 'bg-red-50 border-red-200', circle: 'stroke-red-500' };
  };

  const scoreDetails = report ? getScoreColor(report.score) : { text: 'text-slate-600', bg: 'bg-slate-50 border-slate-200', circle: 'stroke-slate-400' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
      <div className="relative w-full max-w-5xl h-[85vh] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-slate-200">
        
        {/* Modal Header */}
        <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-gradient-to-tr from-violet-600 to-indigo-600 rounded-xl text-white shadow-md shadow-indigo-500/10">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">AI Resume Health Check</h2>
              <p className="text-xs text-slate-500 mt-0.5">Instant professional review powered by Gemini AI</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto flex flex-col min-h-0">
          
          {/* Welcome / Init state */}
          {!loading && !report && !error && (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 max-w-2xl mx-auto space-y-6">
              <div className="w-16 h-16 bg-violet-50 rounded-2xl flex items-center justify-center text-violet-600 border border-violet-100">
                <Award className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">Is your resume recruiter-ready?</h3>
                <p className="text-sm text-slate-500 mt-2">
                  Our advanced AI analyzer will evaluate your personal summary and work experience descriptions. It checks for action verbs, grammar clarity, structural impact, and quantified performance metrics to help you land more interviews.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full pt-2">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-left">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs mb-2">1</div>
                  <h4 className="text-xs font-bold text-slate-800">Impact Analysis</h4>
                  <p className="text-[11px] text-slate-400 mt-1">Measures the engagement level of your writing phrasing.</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-left">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs mb-2">2</div>
                  <h4 className="text-xs font-bold text-slate-800">Metrics Scanner</h4>
                  <p className="text-[11px] text-slate-400 mt-1">Checks if you quantified your achievements and growth metrics.</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-left">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs mb-2">3</div>
                  <h4 className="text-xs font-bold text-slate-800">Auto Rewrite</h4>
                  <p className="text-[11px] text-slate-400 mt-1">Generates professional high-impact rewrites you can apply instantly.</p>
                </div>
              </div>

              <button
                onClick={runHealthCheck}
                className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold rounded-full hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Analyze My Resume Now
              </button>
            </div>
          )}

          {/* Loading state */}
          {loading && (
            <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-md mx-auto text-center space-y-5">
              <div className="relative">
                <div className="w-16 h-16 border-4 border-violet-100 border-t-violet-600 rounded-full animate-spin"></div>
                <Sparkles className="w-6 h-6 text-violet-500 absolute inset-0 m-auto animate-pulse" />
              </div>
              <div className="space-y-1">
                <h3 className="text-md font-bold text-slate-900">Conducting Resume Audit...</h3>
                <p className="text-xs text-slate-500 font-medium h-12 flex items-center justify-center">
                  {loadingTips[loadingTipIndex]}
                </p>
              </div>
              <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                <div className="bg-violet-600 h-full rounded-full animate-[loading-bar_15s_ease-out_infinite]" style={{ width: '85%' }}></div>
              </div>
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-xl mx-auto text-center space-y-5">
              <div className="w-12 h-12 bg-red-50 text-red-500 border border-red-100 rounded-2xl flex items-center justify-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h3 className="text-md font-bold text-slate-900">Audit Request Unsuccessful</h3>
                <p className="text-xs text-red-600 bg-red-50/50 p-4 rounded-xl border border-red-100/50 font-medium leading-relaxed max-h-48 overflow-y-auto text-left">
                  {error}
                </p>
              </div>
              
              <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl text-xs text-slate-500 text-left space-y-2">
                <p className="font-semibold text-slate-700">How to fix this:</p>
                <ul className="list-disc list-inside space-y-1 pl-1">
                  <li>Make sure your Gemini API key is validly configured inside your AI Studio Secrets.</li>
                  <li>Ensure your internet connection is stable.</li>
                  <li>Verify that you entered your Name and Email in the Basics tab before checking.</li>
                </ul>
              </div>

              <div className="flex gap-3 w-full max-w-xs">
                <button
                  onClick={onClose}
                  className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-700 rounded-xl font-bold text-xs hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={runHealthCheck}
                  className="flex-1 px-4 py-2.5 bg-primary text-white rounded-xl font-bold text-xs hover:bg-primary-fixed-dim hover:text-on-primary-fixed-variant transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Try Again
                </button>
              </div>
            </div>
          )}

          {/* Report Result State */}
          {!loading && report && (
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-10 h-full divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
              
              {/* Left Score Column */}
              <div className="lg:col-span-3 p-6 bg-slate-50/50 flex flex-col gap-6 items-center lg:items-stretch overflow-y-auto">
                <div className="text-center space-y-3">
                  <span className="text-[10px] font-extrabold text-slate-400 tracking-wider uppercase">Health Score</span>
                  
                  {/* Circular Score Gauge */}
                  <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle 
                        cx="64" cy="64" r="54" 
                        className="stroke-slate-150 fill-none" 
                        strokeWidth="8" 
                      />
                      <circle 
                        cx="64" cy="64" r="54" 
                        className={`fill-none transition-all duration-1000 ${scoreDetails.circle}`} 
                        strokeWidth="8" 
                        strokeDasharray={2 * Math.PI * 54}
                        strokeDashoffset={2 * Math.PI * 54 * (1 - report.score / 100)}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className={`text-3xl font-extrabold tracking-tight ${scoreDetails.text}`}>
                        {report.score}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400">/ 100</span>
                    </div>
                  </div>

                  <div className={`inline-block px-3 py-1 text-xs font-bold rounded-full border ${scoreDetails.bg}`}>
                    {report.score >= 85 ? 'Excellent Profile' : report.score >= 70 ? 'Good Potential' : 'Needs Optimization'}
                  </div>
                </div>

                <div className="border-t border-slate-150 pt-5 space-y-4 w-full">
                  <h4 className="text-xs font-bold text-slate-800 tracking-wide uppercase">Audit Summary</h4>
                  <div className="space-y-3 text-xs">
                    <div className="flex items-start gap-2.5 text-slate-600">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 shrink-0"></span>
                      <span>Analyzed your Summary block and experience descriptions.</span>
                    </div>
                    <div className="flex items-start gap-2.5 text-slate-600">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 shrink-0"></span>
                      <span>Verified action-oriented vocabulary and metric impact.</span>
                    </div>
                    <div className="flex items-start gap-2.5 text-slate-600">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 shrink-0"></span>
                      <span>Created custom, polished alternatives optimized for Applicant Tracking Systems (ATS).</span>
                    </div>
                  </div>
                </div>

                <div className="mt-auto pt-6 border-t border-slate-150 hidden lg:block">
                  <button
                    onClick={runHealthCheck}
                    className="w-full py-2.5 border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-200 bg-white hover:bg-indigo-50 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Re-Analyze Resume
                  </button>
                </div>
              </div>

              {/* Right Details Column */}
              <div className="lg:col-span-7 p-6 overflow-y-auto space-y-8">
                
                {/* 1. SUMMARY FEEDBACK */}
                <div className="space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-800 tracking-wide uppercase flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-violet-600"></span>
                    1. Professional Summary Audit
                  </h3>

                  <div className="bg-slate-50 border border-slate-200/60 rounded-2xl p-5 space-y-4">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 mb-1">Current Text</h4>
                      <p className="text-xs text-slate-500 bg-white p-3 rounded-xl border border-slate-100 max-h-24 overflow-y-auto italic">
                        {resumeData.basics.summary || "No summary written yet. Click 'Apply Rewrite' to insert a stunning AI-crafted summary."}
                      </p>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 mb-1">AI Assessment</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {report.summaryFeedback.assessment}
                        </p>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-slate-800 mb-1.5">Actionable Suggestions</h4>
                        <ul className="space-y-2">
                          {report.summaryFeedback.suggestions.map((suggestion, idx) => (
                            <li key={idx} className="text-xs text-slate-600 flex items-start gap-2">
                              <span className="text-violet-500 font-extrabold mt-0.5">•</span>
                              <span>{suggestion}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="border-t border-slate-200/60 pt-4 mt-2 space-y-3">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 mb-1 flex items-center gap-1 text-indigo-600">
                          <Sparkles className="w-3.5 h-3.5" /> Suggested ATS-Friendly Polish
                        </h4>
                        <p className="text-xs text-slate-700 bg-indigo-50/40 border border-indigo-100/60 p-4 rounded-xl leading-relaxed font-medium">
                          {report.summaryFeedback.suggestedRewrite}
                        </p>
                      </div>

                      <div className="flex justify-end">
                        <button
                          onClick={() => handleApplySummary(report.summaryFeedback.suggestedRewrite)}
                          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                            appliedSummary 
                              ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/10' 
                              : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700 shadow-md shadow-indigo-500/15'
                          }`}
                        >
                          {appliedSummary ? (
                            <>
                              <Check className="w-4 h-4" />
                              Applied!
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              Apply Rewrite
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. EXPERIENCE FEEDBACK */}
                <div className="space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-800 tracking-wide uppercase flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-600"></span>
                    2. Work Experience Analysis
                  </h3>

                  {report.experienceFeedback.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No experience entries were provided or analyzed.</p>
                  ) : (
                    <div className="space-y-6">
                      {report.experienceFeedback.map((expFeedback) => {
                        // Find matching original experience description
                        const origExp = resumeData.experience.find(e => e.id === expFeedback.id);
                        const isApplied = appliedExperiences[expFeedback.id];

                        return (
                          <div 
                            key={expFeedback.id} 
                            className="bg-slate-50 border border-slate-200/60 rounded-2xl p-5 space-y-4"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-150 pb-3">
                              <div>
                                <h4 className="text-xs font-extrabold text-slate-800">
                                  {expFeedback.role || 'N/A'}
                                </h4>
                                <p className="text-[10px] text-slate-400 font-bold mt-0.5">
                                  {expFeedback.company || 'N/A'}
                                </p>
                              </div>
                              <span className="px-2 py-0.5 bg-indigo-50 text-[9px] text-indigo-600 border border-indigo-100 font-extrabold rounded">
                                ID: {expFeedback.id}
                              </span>
                            </div>

                            <div>
                              <h5 className="text-xs font-bold text-slate-800 mb-1">Current Description</h5>
                              <p className="text-xs text-slate-500 bg-white p-3 rounded-xl border border-slate-100 max-h-24 overflow-y-auto italic leading-relaxed">
                                {origExp?.description || "No description provided."}
                              </p>
                            </div>

                            <div className="space-y-3">
                              <div>
                                <h5 className="text-xs font-bold text-slate-800 mb-1">AI Assessment</h5>
                                <p className="text-xs text-slate-600 leading-relaxed">
                                  {expFeedback.assessment}
                                </p>
                              </div>

                              <div>
                                <h5 className="text-xs font-bold text-slate-800 mb-1.5">Actionable Suggestions</h5>
                                <ul className="space-y-2">
                                  {expFeedback.suggestions.map((suggestion, idx) => (
                                    <li key={idx} className="text-xs text-slate-600 flex items-start gap-2">
                                      <span className="text-indigo-500 font-extrabold mt-0.5">•</span>
                                      <span>{suggestion}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </div>

                            <div className="border-t border-slate-200/60 pt-4 mt-2 space-y-3">
                              <div>
                                <h5 className="text-xs font-bold text-slate-800 mb-1 flex items-center gap-1 text-indigo-600">
                                  <Sparkles className="w-3.5 h-3.5" /> High-Impact Bullet Alternative
                                </h5>
                                <p className="text-xs text-slate-700 bg-indigo-50/40 border border-indigo-100/60 p-4 rounded-xl leading-relaxed font-medium">
                                  {expFeedback.suggestedRewrite}
                                </p>
                              </div>

                              <div className="flex justify-end">
                                <button
                                  onClick={() => handleApplyExperience(expFeedback.id, expFeedback.suggestedRewrite)}
                                  className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all ${
                                    isApplied 
                                      ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/10' 
                                      : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700 shadow-md shadow-indigo-500/15'
                                  }`}
                                >
                                  {isApplied ? (
                                    <>
                                      <Check className="w-4 h-4" />
                                      Applied!
                                    </>
                                  ) : (
                                    <>
                                      <Sparkles className="w-3.5 h-3.5" />
                                      Apply Rewrite
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50 shrink-0">
          <div className="flex items-center gap-1 text-[10px] font-medium text-slate-400">
            <CheckCircle2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>Changes auto-save instantly and sync to live A4 page preview</span>
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer shadow-sm"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
}
