import { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, FileText, Download, LogOut, LogIn, CheckCircle2, 
  AlertCircle, ShieldAlert, CloudLightning, HelpCircle, FileDown,
  Share2, Save, ChevronDown, Printer
} from 'lucide-react';
import { ResumeData, ReviewerComment } from './types';
import AuthPage from './components/AuthPage';
import ResumeForm from './components/ResumeForm';
import ResumePreview from './components/ResumePreview';
import HealthCheckModal from './components/HealthCheckModal';
import JobMatchingView from './components/JobMatchingView';
import ShareModal from './components/ShareModal';
import { supabase } from './lib/supabase';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuthModal from './components/Auth/AuthModal';
import { saveResume, loadResume } from './lib/api';

const DEFAULT_RESUME: ResumeData = {
  basics: {
    name: 'Jane Doe',
    email: 'jane.doe@example.com',
    phone: '+1 (555) 123-4567',
    linkedin: 'linkedin.com/in/janedoe',
    github: 'github.com/janedoe',
    summary: 'Dedicated Senior Software Engineer with 5+ years of experience specializing in building responsive React applications and robust Node.js APIs. Passionate about beautiful UI/UX, clean code architectures, and mentoring development teams.'
  },
  education: [
    {
      id: 'edu-1',
      degree: 'B.S. in Computer Science',
      school: 'Metropolitan Tech University',
      year: '2016 - 2020',
      description: 'Graduated Magna Cum Laude. Academic Focus on Distributed Systems, Software Architecture, and Database Design.'
    }
  ],
  experience: [
    {
      id: 'exp-1',
      role: 'Senior Software Engineer',
      company: 'CloudVibe Technologies',
      duration: '2022 - Present',
      description: 'Architected a next-gen dashboard utilizing React, TypeScript, and Tailwind CSS, increasing page responsiveness by 35%. Mentored 4 junior developers and oversaw sprint deliverables.'
    },
    {
      id: 'exp-2',
      role: 'Frontend Engineer',
      company: 'Innovate Creative Agency',
      duration: '2020 - 2022',
      description: 'Developed and shipped high-performance marketing landing pages and custom client dashboards. Reduced bundle size by 25% by implementing lazy loading and optimizing asset delivery.'
    }
  ],
  skills: ['React', 'TypeScript', 'Node.js', 'Express', 'Tailwind CSS', 'HTML5/CSS3', 'Git', 'REST APIs', 'CI/CD', 'UI/UX Design'],
  selectedTemplate: 'modern'
};

export function ResumeBuilderApp() {
  const { currentUser, token: supabaseToken, signOut: supabaseSignOut } = useAuth();

  const [token, setToken] = useState<string | null>(localStorage.getItem('resume_auth_token'));
  const [email, setEmail] = useState<string | null>(localStorage.getItem('resume_auth_email'));
  const [isGuest, setIsGuest] = useState<boolean>(localStorage.getItem('resume_guest_mode') === 'true');
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(!token && !isGuest);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);

  useEffect(() => {
    if (currentUser) {
      setToken(supabaseToken);
      setEmail(currentUser.email ?? null);
      setIsGuest(false);
      setIsAuthOpen(false);
    } else {
      const storedToken = localStorage.getItem('resume_auth_token');
      const storedEmail = localStorage.getItem('resume_auth_email');
      const storedGuest = localStorage.getItem('resume_guest_mode') === 'true';
      setToken(storedToken);
      setEmail(storedEmail);
      setIsGuest(storedGuest);
      setIsAuthOpen(!storedToken && !storedGuest);
    }
  }, [currentUser, supabaseToken]);

  const [resumeData, setResumeData] = useState<ResumeData>(DEFAULT_RESUME);
  const [loading, setLoading] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error' | 'loading'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [supabaseStatus, setSupabaseStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [exporting, setExporting] = useState<boolean>(false);
  const [isHealthCheckOpen, setIsHealthCheckOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'basics' | 'experience' | 'education' | 'skills' | 'jobs'>('basics');
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsExportDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Sharing & Collaboration State
  const [isShareOpen, setIsShareOpen] = useState<boolean>(false);
  const [comments, setComments] = useState<ReviewerComment[]>([]);
  const [privacySettings, setPrivacySettings] = useState({
    isPublic: true,
    isSearchable: false,
    hideContactInfo: false,
    hiddenSections: [] as string[]
  });

  const handleAcceptComment = (commentId: string, section: string, targetId?: string, text?: string) => {
    if (!text) return;
    setResumeData(prev => {
      const updated = { ...prev };
      if (section === 'summary') {
        updated.basics = { ...updated.basics, summary: text };
      } else if (section === 'basics') {
        updated.basics = { ...updated.basics, name: text };
      } else if (section === 'experience' && targetId) {
        updated.experience = updated.experience.map(exp => 
          exp.id === targetId ? { ...exp, description: text } : exp
        );
      } else if (section === 'education' && targetId) {
        updated.education = updated.education.map(edu => 
          edu.id === targetId ? { ...edu, description: text } : edu
        );
      } else if (section === 'skills') {
        updated.skills = text.split(',').map(s => s.trim()).filter(Boolean);
      }
      return updated;
    });
    setComments(prev => prev.filter(c => c.id !== commentId));
  };

  const handleRejectComment = (commentId: string) => {
    setComments(prev => prev.filter(c => c.id !== commentId));
  };

  const handleAddComment = (comment: ReviewerComment) => {
    setComments(prev => [comment, ...prev]);
  };

  const handleApplySummaryRewrite = (newSummary: string) => {
    setResumeData(prev => ({
      ...prev,
      basics: {
        ...prev.basics,
        summary: newSummary
      }
    }));
  };

  const handleApplyExperienceRewrite = (expId: string, newDescription: string) => {
    setResumeData(prev => ({
      ...prev,
      experience: prev.experience.map(exp => {
        if (exp.id === expId) {
          return { ...exp, description: newDescription };
        }
        return exp;
      })
    }));
  };

  const isInitialLoad = useRef(true);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize and fetch saved resume
  useEffect(() => {
    const loadUserData = async () => {
      if (currentUser) {
        setSaveStatus('loading');
        const savedResume = await loadResume(currentUser.id);
        if (savedResume && savedResume.data) {
          setResumeData(savedResume.data as any);
          validate(savedResume.data as any);
        } else {
          // Fallback to fetch from API
          await fetchResume();
        }
        setSaveStatus('idle');
      } else {
        // Load from localStorage for guest users
        const guestData = localStorage.getItem('guestResume');
        if (guestData) {
          try {
            const parsed = JSON.parse(guestData);
            setResumeData(parsed);
            validate(parsed);
          } catch (e) {
            console.error('Failed to parse guestResume from localStorage', e);
            await fetchResume();
          }
        } else {
          await fetchResume();
        }
      }
    };
    loadUserData();
  }, [currentUser]);

  // Handle auto-save whenever resumeData changes
  useEffect(() => {
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      return;
    }

    // Trigger local validation
    const isValid = validate(resumeData);
    if (!isValid) {
      setSaveStatus('error');
      return;
    }

    // Debounce Save to API (2 seconds of inactivity)
    setSaveStatus('saving');
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      handleSave();
    }, 2000);

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [resumeData]);

  // Fetch Resume from API
  const fetchResume = async () => {
    setLoading(true);
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch('/api/resume', { headers });
      if (!response.ok) {
        throw new Error('Failed to fetch resume.');
      }
      const data = await response.json();

      // Let's also check if there is a valid backup in Supabase
      if (supabase) {
        try {
          const userEmail = email || localStorage.getItem('resume_auth_email') || 'guest';
          const { data: supaData, error } = await supabase
            .from('resumes')
            .select('resume_data')
            .eq('email', userEmail)
            .single();
          
          if (!error && supaData && supaData.resume_data) {
            console.log('Successfully synchronized with Supabase database backup.');
            setResumeData(supaData.resume_data as any);
            validate(supaData.resume_data as any);
            setSupabaseStatus('synced');
            setLoading(false);
            return;
          }
        } catch (supaErr) {
          console.warn('Could not read from Supabase table:', supaErr);
        }
      }

      setResumeData(data);
      // Run initial validation
      validate(data);
    } catch (err) {
      console.error('Error fetching resume:', err);
    } finally {
      setLoading(false);
    }
  };

  // Save Resume Handler
  const handleSave = async () => {
    setSaveStatus('saving');
    setErrorMessage(null);
    
    if (currentUser) {
      // Save to Supabase
      const result = await saveResume(currentUser.id, resumeData);
      
      if (result.error) {
        setSaveStatus('error');
        setErrorMessage(result.message || result.error);
        setTimeout(() => setSaveStatus('idle'), 3000);
      } else {
        setSaveStatus('saved');
        setSupabaseStatus('synced');
        setTimeout(() => setSaveStatus('idle'), 3000);
      }
    } else {
      // Save to localStorage for guests
      localStorage.setItem('guestResume', JSON.stringify(resumeData));
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  // Local Validation Routine
  const validate = (data: ResumeData): boolean => {
    const errors: Record<string, string> = {};
    if (!data.basics.name || !data.basics.name.trim()) {
      errors.name = 'Full Name is required.';
    }
    if (!data.basics.email || !data.basics.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.basics.email)) {
      errors.email = 'Please enter a valid email address.';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Auth Handlers
  const handleAuthSuccess = (newToken: string, userEmail: string) => {
    localStorage.setItem('resume_auth_token', newToken);
    localStorage.setItem('resume_auth_email', userEmail);
    localStorage.removeItem('resume_guest_mode');
    setToken(newToken);
    setEmail(userEmail);
    setIsGuest(false);
    setIsAuthOpen(false);
    isInitialLoad.current = true; // reset to prevent double saving on initial fetch
  };

  const handleContinueAsGuest = () => {
    localStorage.setItem('resume_guest_mode', 'true');
    setIsGuest(true);
    setIsAuthOpen(false);
    isInitialLoad.current = true;
  };

  const handleLogout = async () => {
    try {
      await supabaseSignOut();
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });
    } catch (err) {
      console.error('Logout error:', err);
    }

    localStorage.removeItem('resume_auth_token');
    localStorage.removeItem('resume_auth_email');
    localStorage.removeItem('resume_guest_mode');
    setToken(null);
    setEmail(null);
    setIsGuest(false);
    setResumeData(DEFAULT_RESUME);
    setIsAuthOpen(true);
  };

  // Export PDF using html2pdf.js loaded from CDN
  const handleExportPDF = () => {
    setIsExportDropdownOpen(false);
    const element = document.getElementById('resume-pdf-root');
    if (!element) return;

    setExporting(true);

    // Save active transform
    const prevTransform = element.style.transform;
    element.style.transform = 'none';

    const options = {
      margin:       0,
      filename:     `${resumeData.basics.name.trim().replace(/\s+/g, '_')}_Resume.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { 
        scale: 2, 
        useCORS: true,
        logging: false 
      },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    const h2p = (window as any).html2pdf;
    if (h2p) {
      h2p().from(element).set(options).save().then(() => {
        element.style.transform = prevTransform;
        setExporting(false);
      }).catch((err: any) => {
        console.error('PDF export failed:', err);
        element.style.transform = prevTransform;
        setExporting(false);
      });
    } else {
      alert('PDF generation engine is still loading. Please wait a second and try again.');
      element.style.transform = prevTransform;
      setExporting(false);
    }
  };

  // Render Authentication screen if required
  if (isAuthOpen) {
    return (
      <AuthPage 
        onAuthSuccess={handleAuthSuccess} 
        onContinueAsGuest={handleContinueAsGuest} 
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden bg-[#f8f9ff]">
      {/* Dynamic Blur Overlays for premium look */}
      <div className="absolute top-[5%] left-[10%] w-96 h-96 bg-primary/10 rounded-full blur-[120px] -z-10"></div>
      <div className="absolute bottom-[10%] right-[10%] w-[32rem] h-[32rem] bg-secondary/10 rounded-full blur-[140px] -z-10"></div>

      {/* Header */}
      <header className="sticky top-0 px-6 py-4 bg-white/75 backdrop-blur-xl border-b border-slate-200/60 flex flex-wrap justify-between items-center gap-4 shrink-0 shadow-sm z-30">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-gradient-to-tr from-accent-blue to-accent-purple rounded-xl text-white shadow-md shadow-indigo-500/10">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-md font-extrabold tracking-tight text-slate-950 font-sans">
              ResumePro
            </h1>
            <p className="text-[10px] text-slate-500 font-medium">Interactive Resume Builder</p>
          </div>
        </div>

        {/* Guest alert message if editing as Guest */}
        {isGuest && !currentUser && (
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-amber-50 border border-amber-200/80 rounded-2xl text-amber-700 text-xs font-semibold shadow-sm">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Editing as Guest. Log in to ensure your progress is secured!</span>
            <button 
              onClick={() => setShowAuthModal(true)}
              className="ml-2 px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold text-[10px] transition-colors cursor-pointer"
            >
              Sign Up
            </button>
          </div>
        )}

        <div className="flex items-center gap-3">
          {/* Auth State Component */}
          {!currentUser ? (
            <button
              onClick={() => setShowAuthModal(true)}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-full transition-all duration-200 shadow-md shadow-amber-500/10 hover:shadow-amber-500/20 active:scale-95 cursor-pointer"
            >
              Sign Up
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span 
                className="hidden md:inline-block text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full max-w-[150px] truncate" 
                title={currentUser.email ?? undefined}
              >
                {currentUser.email}
              </span>
              <span className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full shrink-0">
                Saved to cloud ✓
              </span>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 border border-slate-200 hover:border-red-200 text-slate-500 hover:text-red-650 bg-white/50 hover:bg-red-50 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer"
              >
                Logout
              </button>
            </div>
          )}

          {/* AI Health Check */}
          <button
            onClick={() => setIsHealthCheckOpen(true)}
            className="px-4 py-2.5 rounded-full text-xs font-bold flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700 transition-all shadow-lg shadow-indigo-500/15 hover:shadow-indigo-500/30 hover:scale-102 active:scale-98 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">AI Health Check</span>
            <span className="sm:hidden">Audit</span>
          </button>

          {/* Export PDF (blue, primary) with Dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              onClick={() => setIsExportDropdownOpen(!isExportDropdownOpen)}
              disabled={exporting || !!validationErrors.name || !!validationErrors.email}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-full text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-500/15 hover:shadow-blue-500/30 hover:scale-102 active:scale-98 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {exporting ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0"></span>
                  Generating...
                </>
              ) : (
                <>
                  <FileDown className="w-4 h-4 shrink-0" />
                  <span>Export Resume</span>
                  <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                </>
              )}
            </button>

            {isExportDropdownOpen && (
              <div className="absolute right-0 mt-2.5 w-60 bg-white border border-slate-200/80 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3.5 py-1.5 border-b border-slate-100 mb-1">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Choose Format</span>
                </div>
                <button
                  onClick={handleExportPDF}
                  className="w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-start gap-3 transition-colors cursor-pointer"
                >
                  <FileDown className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs font-bold text-slate-800">Download PDF Document</span>
                    <span className="block text-[9px] text-slate-500 mt-0.5">High-fidelity export using HTML-to-PDF</span>
                  </div>
                </button>
                <button
                  onClick={() => {
                    setIsExportDropdownOpen(false);
                    window.print();
                  }}
                  className="w-full text-left px-4 py-2.5 hover:bg-slate-50 flex items-start gap-3 transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-xs font-bold text-slate-800">Print / Save Vector PDF</span>
                    <span className="block text-[9px] text-slate-500 mt-0.5">Crisp browser vector print system</span>
                  </div>
                </button>
              </div>
            )}
          </div>

          {saveStatus === 'error' && errorMessage && (
            <span className="text-red-500 text-xs font-semibold max-w-[200px] truncate animate-pulse" title={errorMessage}>
              {errorMessage}
            </span>
          )}

          {/* Save Button (green, with save status) */}
          <button
            onClick={handleSave}
            disabled={saveStatus === 'saving'}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-500/15 hover:shadow-emerald-500/30 hover:scale-102 active:scale-98 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {saveStatus === 'saving' ? (
              <>
                <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0"></span>
                Saving...
              </>
            ) : saveStatus === 'saved' ? (
              <>
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                Saved ✓
              </>
            ) : saveStatus === 'error' ? (
              <>
                <AlertCircle className="w-4 h-4 shrink-0" />
                Save Error ⚠
              </>
            ) : (
              <>
                <Save className="w-4 h-4 shrink-0" />
                Save
              </>
            )}
          </button>

          {/* Share Button */}
          <button
            onClick={() => setIsShareOpen(true)}
            className="px-4 py-2.5 rounded-full text-xs font-bold flex items-center gap-2 bg-slate-100 hover:bg-slate-200 border border-slate-200/60 text-slate-700 hover:text-slate-900 transition-all hover:scale-102 active:scale-98 cursor-pointer shadow-sm"
          >
            <Share2 className="w-4 h-4 shrink-0 text-indigo-500" />
            <span>Share</span>
          </button>
        </div>
      </header>

      {/* Main Workspace Body */}
      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8">
          <span className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></span>
          <p className="text-sm font-semibold text-slate-500">Loading your profile from the cloud...</p>
        </div>
      ) : (
        <main className="flex-1 grid grid-cols-1 lg:grid-cols-10 gap-6 p-6 h-[calc(100vh-80px)] overflow-hidden items-stretch">
          
          {/* Form input controls - Left panel */}
          <section className="lg:col-span-4 flex flex-col h-full min-h-[450px] no-print">
            <ResumeForm 
              data={resumeData} 
              onChange={setResumeData} 
              saveStatus={saveStatus}
              supabaseStatus={supabaseStatus}
              validationErrors={validationErrors}
              onOpenHealthCheck={() => setIsHealthCheckOpen(true)}
              activeTab={activeTab}
              onActiveTabChange={setActiveTab}
              token={token}
            />
          </section>

          {/* Right panel: A4 Paper Mockup OR Job Matching Interface */}
          <section className="lg:col-span-6 flex flex-col h-full overflow-hidden print:col-span-10 print:w-full print:p-0">
            {activeTab === 'jobs' ? (
              <JobMatchingView resumeData={resumeData} token={token} />
            ) : (
              <ResumePreview 
                data={resumeData} 
                comments={comments}
                onAcceptComment={handleAcceptComment}
                onRejectComment={handleRejectComment}
                privacySettings={privacySettings}
              />
            )}
          </section>

        </main>
      )}

      {/* AI Health Check Modal Overlay */}
      <HealthCheckModal 
        isOpen={isHealthCheckOpen}
        onClose={() => setIsHealthCheckOpen(false)}
        resumeData={resumeData}
        onApplySummaryRewrite={handleApplySummaryRewrite}
        onApplyExperienceRewrite={handleApplyExperienceRewrite}
        token={token}
      />

      {/* Share Modal Overlay */}
      <ShareModal 
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        resumeData={resumeData}
        comments={comments}
        onAddComment={handleAddComment}
        privacySettings={privacySettings}
        onUpdatePrivacy={setPrivacySettings}
        onTriggerPdfExport={handleExportPDF}
      />

      {/* Supabase Auth Modal Overlay */}
      <AuthModal 
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ResumeBuilderApp />
    </AuthProvider>
  );
}
