import React, { useState, useMemo } from 'react';
import { 
  Search, MapPin, Briefcase, DollarSign, Bookmark, Sparkles, 
  Check, X, GraduationCap, AlertCircle, RefreshCw, FileText, 
  Send, Copy, CheckCircle2, BookmarkCheck
} from 'lucide-react';
import { ResumeData, Job, JobMatchResult } from '../types';
import { calculateJobMatches } from '../utils/matching';
import { SAMPLE_JOBS } from '../data/sampleJobs';

interface JobMatchingViewProps {
  resumeData: ResumeData;
  token: string | null;
}

export default function JobMatchingView({ resumeData, token }: JobMatchingViewProps) {
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [expFilter, setExpFilter] = useState<string>('All');
  const [locFilter, setLocFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');

  // Bookmarking state (persisted in localStorage)
  const [savedJobIds, setSavedJobIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('resume_saved_jobs');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Modal detail view state
  const [selectedMatch, setSelectedMatch] = useState<JobMatchResult | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Cover Letter generation state
  const [coverLetter, setCoverLetter] = useState<string | null>(null);
  const [loadingLetter, setLoadingLetter] = useState(false);
  const [letterError, setLetterError] = useState<string | null>(null);
  const [copiedLetter, setCopiedLetter] = useState(false);
  const [appliedJobs, setAppliedJobs] = useState<Record<string, boolean>>({});

  // Dynamic matching calculation
  const allMatches = useMemo(() => {
    return calculateJobMatches(resumeData, SAMPLE_JOBS);
  }, [resumeData]);

  // Filter and Search application
  const filteredMatches = useMemo(() => {
    return allMatches.filter(match => {
      const job = match.job;
      
      // Search matches title, company, description, or required skills
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch = !query || 
        job.title.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        job.description.toLowerCase().includes(query) ||
        job.requiredSkills.some(s => s.toLowerCase().includes(query));

      // Filter chips
      const matchesExp = expFilter === 'All' || job.experienceLevel === expFilter;
      const matchesLoc = locFilter === 'All' || job.locationType === locFilter;
      const matchesType = typeFilter === 'All' || job.jobType === typeFilter;

      return matchesSearch && matchesExp && matchesLoc && matchesType;
    });
  }, [allMatches, searchQuery, expFilter, locFilter, typeFilter]);

  // Handle bookmark click
  const toggleBookmark = (jobId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSavedJobIds(prev => {
      const updated = prev.includes(jobId) 
        ? prev.filter(id => id !== jobId) 
        : [...prev, jobId];
      localStorage.setItem('resume_saved_jobs', JSON.stringify(updated));
      return updated;
    });
  };

  // Trigger Cover Letter Generation
  const generateCoverLetter = async (match: JobMatchResult) => {
    setLoadingLetter(true);
    setLetterError(null);
    setCoverLetter(null);
    setCopiedLetter(false);

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch('/api/jobs/generate-cover-letter', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          resumeData,
          job: match.job
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Failed to generate cover letter (Status ${response.status})`);
      }

      const data = await response.json();
      setCoverLetter(data.coverLetter);
    } catch (err: any) {
      console.error(err);
      setLetterError(err.message || 'An unexpected error occurred while generating the cover letter.');
    } finally {
      setLoadingLetter(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedLetter(true);
    setTimeout(() => setCopiedLetter(false), 3000);
  };

  // Helper for score badge styling
  const getScoreBadgeProps = (score: number) => {
    if (score >= 85) return { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', text: 'Excellent Match', ring: 'ring-emerald-500/10' };
    if (score >= 70) return { bg: 'bg-blue-50 text-blue-700 border-blue-200', text: 'Good Match', ring: 'ring-blue-500/10' };
    if (score >= 50) return { bg: 'bg-amber-50 text-amber-700 border-amber-200', text: 'Fair Match', ring: 'ring-amber-500/10' };
    return { bg: 'bg-slate-100 text-slate-600 border-slate-200', text: 'Low Match', ring: 'ring-slate-500/10' };
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 rounded-3xl border border-slate-200 overflow-hidden">
      
      {/* Header Panel */}
      <div className="p-6 bg-white border-b border-slate-150 shrink-0">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600 animate-pulse" />
            Find Your Perfect Job Match
          </h2>
          <p className="text-xs text-slate-500 mt-1 font-medium">
            AI-driven algorithm analyzes your resume keywords, skills, and experience level to match you with compatible roles.
          </p>
        </div>

        {/* Search controls */}
        <div className="mt-5 flex gap-3 flex-col sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search job titles, companies, or keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:bg-white transition-all text-slate-800"
            />
          </div>
        </div>

        {/* Filters Panel */}
        <div className="mt-4 flex flex-wrap gap-2.5 items-center">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">Filters:</span>
          
          {/* Experience Filter */}
          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200/50">
            {['All', 'Entry', 'Mid', 'Senior'].map((exp) => (
              <button
                key={exp}
                onClick={() => setExpFilter(exp)}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-all cursor-pointer ${
                  expFilter === exp 
                    ? 'bg-white text-slate-900 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {exp === 'All' ? 'Exp: All' : exp}
              </button>
            ))}
          </div>

          {/* Location Filter */}
          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200/50">
            {['All', 'Remote', 'Hybrid', 'On-site'].map((loc) => (
              <button
                key={loc}
                onClick={() => setLocFilter(loc)}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-all cursor-pointer ${
                  locFilter === loc 
                    ? 'bg-white text-slate-900 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {loc === 'All' ? 'Loc: All' : loc}
              </button>
            ))}
          </div>

          {/* Job Type Filter */}
          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200/50">
            {['All', 'Full-time', 'Part-time', 'Contract'].map((type) => (
              <button
                key={type}
                onClick={() => setTypeFilter(type)}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-md transition-all cursor-pointer ${
                  typeFilter === type 
                    ? 'bg-white text-slate-900 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {type === 'All' ? 'Type: All' : type}
              </button>
            ))}
          </div>

          {/* Reset Filters */}
          {(expFilter !== 'All' || locFilter !== 'All' || typeFilter !== 'All' || searchQuery !== '') && (
            <button
              onClick={() => {
                setExpFilter('All');
                setLocFilter('All');
                setTypeFilter('All');
                setSearchQuery('');
              }}
              className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 underline cursor-pointer"
            >
              Clear all
            </button>
          )}
        </div>
      </div>

      {/* Grid listing container */}
      <div className="flex-1 overflow-y-auto p-6">
        {filteredMatches.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-center p-8 bg-white border border-dashed border-slate-200 rounded-3xl">
            <AlertCircle className="w-8 h-8 text-slate-300 mb-2" />
            <h4 className="text-sm font-bold text-slate-800">No jobs matched your criteria</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-xs leading-relaxed">
              Try modifying your search text, adjusting filter chips, or adding more skills & experiences to your resume!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredMatches.map((match) => {
              const { job, score, matchingSkills } = match;
              const isSaved = savedJobIds.includes(job.id);
              const badgeProps = getScoreBadgeProps(score);

              return (
                <div 
                  key={job.id}
                  onClick={() => {
                    setSelectedMatch(match);
                    setCoverLetter(null);
                    setLetterError(null);
                    setIsModalOpen(true);
                  }}
                  className="group relative bg-white rounded-2xl border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-md transition-all duration-300 p-5 flex flex-col justify-between cursor-pointer"
                >
                  
                  {/* Top Header Card row */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {/* Logo container */}
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 border border-slate-100 ${job.logoBg}`}>
                        {job.logoText}
                      </div>
                      
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-sm text-slate-800 group-hover:text-indigo-600 transition-colors leading-snug truncate pr-6">
                          {job.title}
                        </h3>
                        <p className="text-xs text-slate-500 font-medium">{job.company}</p>
                      </div>
                    </div>

                    {/* Bookmark */}
                    <button
                      onClick={(e) => toggleBookmark(job.id, e)}
                      className="absolute right-4 top-4 p-1.5 rounded-full text-slate-400 hover:text-indigo-600 hover:bg-slate-50 transition-colors cursor-pointer"
                      title={isSaved ? "Remove from bookmarks" : "Save this job"}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-4 h-4 text-indigo-600 fill-indigo-600/10" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Badges and meta */}
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span className="truncate max-w-[120px]">{job.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                        <Briefcase className="w-3 h-3 text-slate-400" />
                        <span>{job.jobType} • {job.experienceLevel}</span>
                      </div>
                    </div>

                    {/* Match gauge */}
                    <div className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1 font-bold text-[10px] shrink-0 tracking-tight shadow-sm ${badgeProps.bg}`}>
                      {score >= 85 && <Check className="w-3 h-3" />}
                      <span>{score}% Match</span>
                    </div>
                  </div>

                  {/* Salary section */}
                  {job.salaryRange && (
                    <div className="mt-3.5 py-1.5 px-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-1.5">
                      <DollarSign className="w-3 h-3 text-slate-400" />
                      <span className="text-[11px] text-slate-600 font-bold tracking-tight">{job.salaryRange}</span>
                    </div>
                  )}

                  {/* Skills match summary */}
                  <div className="mt-4 border-t border-slate-100 pt-3.5 space-y-2">
                    <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Skills Match</p>
                    <div className="flex flex-wrap gap-1">
                      {job.requiredSkills.slice(0, 3).map((skill, index) => {
                        const isMatch = matchingSkills.includes(skill);
                        return (
                          <span 
                            key={index}
                            className={`text-[9px] font-semibold px-2 py-0.5 rounded-md ${
                              isMatch 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                : 'bg-slate-100 text-slate-500 border border-slate-150'
                            }`}
                          >
                            {skill}
                          </span>
                        );
                      })}
                      {job.requiredSkills.length > 3 && (
                        <span className="text-[9px] font-bold text-slate-400 px-1.5 py-0.5">
                          +{job.requiredSkills.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action row */}
                  <div className="mt-5 pt-3 border-t border-slate-50 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-medium">ATS Checked</span>
                    <span className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 font-bold text-xs rounded-xl group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-all shadow-sm">
                      View Details
                    </span>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* --- MATCH ANALYSIS MODAL --- */}
      {isModalOpen && selectedMatch && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
          <div className="relative w-full max-w-5xl h-[85vh] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col border border-slate-200">
            
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-md border border-slate-100 ${selectedMatch.job.logoBg}`}>
                  {selectedMatch.job.logoText}
                </div>
                <div>
                  <h3 className="text-md font-extrabold text-slate-900 leading-snug flex items-center gap-2">
                    {selectedMatch.job.title}
                    <span className="text-xs text-slate-400 font-medium">at {selectedMatch.job.company}</span>
                  </h3>
                  <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 font-medium">
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-slate-400" />{selectedMatch.job.location}</span>
                    <span>•</span>
                    <span>{selectedMatch.job.jobType}</span>
                    <span>•</span>
                    <span>{selectedMatch.job.experienceLevel} Level</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-0 divide-y lg:divide-y-0 lg:divide-x divide-slate-150">
              
              {/* Left Column: Job Description */}
              <div className="lg:col-span-7 p-6 overflow-y-auto space-y-6 h-full">
                <div className="space-y-4">
                  <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Job Description</h4>
                  <div className="text-slate-700 text-xs leading-relaxed space-y-4 whitespace-pre-line">
                    {selectedMatch.job.description}
                  </div>
                </div>

                {selectedMatch.job.salaryRange && (
                  <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl">
                    <h5 className="text-xs font-bold text-slate-800 mb-1">Estimated Compensation</h5>
                    <p className="text-sm font-extrabold text-indigo-600">{selectedMatch.job.salaryRange} / year</p>
                  </div>
                )}
              </div>

              {/* Right Column: Match Analysis & Cover Letter */}
              <div className="lg:col-span-5 p-6 overflow-y-auto space-y-6 h-full bg-slate-50/30">
                
                {/* Suitability Score */}
                <div className="space-y-3">
                  <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Match Suitability Audit</h4>
                  
                  <div className="bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-sm">
                    <div>
                      <h5 className="text-sm font-extrabold text-slate-800">Job Compatibility</h5>
                      <p className="text-[11px] text-slate-500 mt-0.5">Based on keyword overlaps and educational thresholds.</p>
                    </div>

                    <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="32" cy="32" r="26" className="stroke-slate-100 fill-none" strokeWidth="5" />
                        <circle 
                          cx="32" 
                          cy="32" 
                          r="26" 
                          className={`fill-none stroke-indigo-600 transition-all duration-1000`} 
                          strokeWidth="5" 
                          strokeDasharray={2 * Math.PI * 26}
                          strokeDashoffset={2 * Math.PI * 26 * (1 - selectedMatch.score / 100)}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-sm font-extrabold text-slate-800">{selectedMatch.score}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Match Breakdowns */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-5 shadow-sm">
                  
                  {/* Skills lists */}
                  <div className="space-y-2.5">
                    <h5 className="text-xs font-extrabold text-slate-700">Skills Overlap</h5>
                    
                    {/* Matching skills */}
                    <div>
                      <p className="text-[10px] font-extrabold text-emerald-600 flex items-center gap-1.5 mb-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {selectedMatch.matchingSkills.length} Matching Skills
                      </p>
                      {selectedMatch.matchingSkills.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {selectedMatch.matchingSkills.map((skill, idx) => (
                            <span key={idx} className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-md border border-emerald-100">
                              {skill}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-400 italic">No direct matching skills found in your resume yet.</p>
                      )}
                    </div>

                    {/* Missing skills */}
                    <div className="pt-2">
                      <p className="text-[10px] font-extrabold text-slate-500 flex items-center gap-1.5 mb-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
                        {selectedMatch.missingSkills.length} Recommended Skills to Add
                      </p>
                      {selectedMatch.missingSkills.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {selectedMatch.missingSkills.map((skill, idx) => (
                            <span key={idx} className="bg-slate-100 text-slate-600 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-slate-200">
                              {skill}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[10px] text-emerald-600 italic font-bold">You possess all required skills for this job listing!</p>
                      )}
                    </div>
                  </div>

                  {/* Stats bars */}
                  <div className="border-t border-slate-100 pt-3.5 space-y-3.5">
                    <div>
                      <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                        <span>Experience Match</span>
                        <span>{selectedMatch.experienceMatchScore}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${selectedMatch.experienceMatchScore}%` }}></div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-xs font-bold text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <div className="flex items-center gap-1.5">
                        <GraduationCap className="w-4 h-4 text-slate-500" />
                        <span>Education Match</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                        selectedMatch.educationMatch 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' 
                          : 'bg-amber-50 text-amber-700 border border-amber-150'
                      }`}>
                        {selectedMatch.educationMatch ? 'Met' : 'Partially Met'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Cover Letter generation widget */}
                <div className="space-y-3">
                  <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">AI Cover Letter Generator</h4>
                  
                  <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
                    {!coverLetter && !loadingLetter && (
                      <div className="text-center space-y-3 py-2">
                        <p className="text-xs text-slate-500">
                          Instantly draft a highly custom, persuasive cover letter matching this job to your specific achievements.
                        </p>
                        <button
                          onClick={() => generateCoverLetter(selectedMatch)}
                          className="w-full py-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-extrabold text-xs rounded-xl shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/25 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          Generate Custom Cover Letter
                        </button>
                      </div>
                    )}

                    {loadingLetter && (
                      <div className="text-center py-6 space-y-3">
                        <div className="w-8 h-8 border-3 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
                        <p className="text-xs text-slate-500 font-medium">Gemini is writing your cover letter...</p>
                      </div>
                    )}

                    {letterError && (
                      <div className="p-3.5 bg-red-50 border border-red-100 text-red-700 rounded-xl text-xs flex flex-col gap-2">
                        <p className="font-semibold">{letterError}</p>
                        <button 
                          onClick={() => generateCoverLetter(selectedMatch)}
                          className="text-[10px] text-indigo-600 hover:underline font-bold text-left cursor-pointer"
                        >
                          Try Again
                        </button>
                      </div>
                    )}

                    {coverLetter && (
                      <div className="space-y-3.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Custom Draft</span>
                          <button
                            onClick={() => copyToClipboard(coverLetter)}
                            className="text-xs text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-1 hover:underline cursor-pointer"
                          >
                            {copiedLetter ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                                <span className="text-emerald-500">Copied!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                Copy to Clipboard
                              </>
                            )}
                          </button>
                        </div>

                        <div className="text-[11px] text-slate-600 bg-slate-50 border border-slate-150 p-4 rounded-xl max-h-56 overflow-y-auto leading-relaxed whitespace-pre-wrap font-medium">
                          {coverLetter}
                        </div>

                        <button
                          onClick={() => generateCoverLetter(selectedMatch)}
                          className="w-full py-2 border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-200 rounded-xl font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          Regenerate letter
                        </button>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50 shrink-0">
              <span className="text-[10px] font-medium text-slate-400 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> Match analysis refreshes dynamically
              </span>
              <div className="flex gap-2.5">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-700 font-bold text-xs rounded-xl hover:bg-slate-100 transition-colors cursor-pointer bg-white"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setAppliedJobs(prev => ({ ...prev, [selectedMatch.job.id]: true }));
                    setTimeout(() => {
                      alert(`Successfully applied to ${selectedMatch.job.company} as ${selectedMatch.job.title}! Your application is marked on file.`);
                      setIsModalOpen(false);
                    }, 500);
                  }}
                  disabled={appliedJobs[selectedMatch.job.id]}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-indigo-500/10 cursor-pointer"
                >
                  {appliedJobs[selectedMatch.job.id] ? "Application Submitted" : "Apply Now"}
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
