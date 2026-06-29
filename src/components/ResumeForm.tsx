import React, { useState } from 'react';
import { 
  User, Briefcase, GraduationCap, Code, Plus, Trash2, 
  Linkedin, Github, Phone, Mail, FileText, CheckCircle2, AlertCircle, Sparkles, Check,
  Database
} from 'lucide-react';
import { ResumeData, Education, Experience } from '../types';
import { SAMPLE_JOBS } from '../data/sampleJobs';
import { calculateJobMatches } from '../utils/matching';

interface ResumeFormProps {
  data: ResumeData;
  onChange: (newData: ResumeData) => void;
  saveStatus: 'idle' | 'saving' | 'saved' | 'error' | 'loading';
  supabaseStatus?: 'idle' | 'syncing' | 'synced' | 'error';
  validationErrors: Record<string, string>;
  onOpenHealthCheck?: () => void;
  activeTab?: 'basics' | 'experience' | 'education' | 'skills' | 'jobs';
  onActiveTabChange?: (tab: 'basics' | 'experience' | 'education' | 'skills' | 'jobs') => void;
  token?: string | null;
}

export default function ResumeForm({ 
  data, 
  onChange, 
  saveStatus, 
  supabaseStatus = 'idle',
  validationErrors, 
  onOpenHealthCheck,
  activeTab: propsActiveTab,
  onActiveTabChange: propsOnActiveTabChange,
  token
}: ResumeFormProps) {
  const [localActiveTab, setLocalActiveTab] = useState<'basics' | 'experience' | 'education' | 'skills' | 'jobs'>('basics');
  const activeTab = propsActiveTab !== undefined ? propsActiveTab : localActiveTab;
  const setActiveTab = (tab: 'basics' | 'experience' | 'education' | 'skills' | 'jobs') => {
    if (propsOnActiveTabChange) {
      propsOnActiveTabChange(tab);
    } else {
      setLocalActiveTab(tab);
    }
  };

  const [newSkill, setNewSkill] = useState('');

  // LinkedIn Import State
  const [linkedinUrl, setLinkedinUrl] = useState('');
  const [pastedText, setPastedText] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [importMode, setImportMode] = useState<'url' | 'text'>('url');
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [importFeedback, setImportFeedback] = useState('');
  const [importMergeType, setImportMergeType] = useState<'merge' | 'overwrite'>('merge');
  const [showImportPanel, setShowImportPanel] = useState(false);

  const handleLinkedInImport = async () => {
    if (importMode === 'url' && !linkedinUrl.trim()) {
      setImportStatus('error');
      setImportFeedback('Please enter a valid LinkedIn profile URL.');
      return;
    }
    if (importMode === 'text' && !pastedText.trim()) {
      setImportStatus('error');
      setImportFeedback('Please paste your LinkedIn profile text.');
      return;
    }

    setIsImporting(true);
    setImportStatus('idle');
    setImportFeedback('');

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      const authToken = token || localStorage.getItem('resume_auth_token');
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const response = await fetch('/api/resume/import-linkedin', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          url: importMode === 'url' ? linkedinUrl.trim() : undefined,
          pastedText: importMode === 'text' ? pastedText : undefined,
        }),
      });

      const resData = await response.json();

      if (!response.ok) {
        throw new Error(resData.error || 'Failed to import LinkedIn profile data.');
      }

      if (!resData.data) {
        throw new Error('No profile data returned from the import service.');
      }

      const importedExperience = (resData.data.experience || []).map((exp: any, idx: number) => ({
        id: `exp-${Date.now()}-${idx}`,
        role: exp.role || '',
        company: exp.company || '',
        duration: exp.duration || '',
        description: exp.description || ''
      }));

      const importedEducation = (resData.data.education || []).map((edu: any, idx: number) => ({
        id: `edu-${Date.now()}-${idx}`,
        degree: edu.degree || '',
        school: edu.school || '',
        year: edu.year || '',
        description: edu.description || ''
      }));

      const importedSkills = resData.data.skills || [];
      const importedBasics = resData.data.basics || {};

      let updatedData = { ...data };

      if (importMergeType === 'overwrite') {
        updatedData.experience = importedExperience;
        updatedData.education = importedEducation;
        if (importedSkills.length > 0) {
          updatedData.skills = importedSkills;
        }
        if (importedBasics.summary) {
          updatedData.basics = {
            ...updatedData.basics,
            summary: importedBasics.summary,
            ...(importedBasics.name ? { name: importedBasics.name } : {})
          };
        }
      } else {
        // Merge data
        updatedData.experience = [...data.experience, ...importedExperience];
        updatedData.education = [...data.education, ...importedEducation];
        
        // Merge unique skills
        const existingSkillsSet = new Set(data.skills);
        importedSkills.forEach((skill: string) => {
          if (skill && skill.trim()) {
            existingSkillsSet.add(skill.trim());
          }
        });
        updatedData.skills = Array.from(existingSkillsSet);

        // Fill in summary if empty
        if (!data.basics.summary && importedBasics.summary) {
          updatedData.basics = {
            ...updatedData.basics,
            summary: importedBasics.summary
          };
        }
      }

      onChange(updatedData);
      setImportStatus('success');
      setImportFeedback(`Successfully imported ${importedExperience.length} work experiences and ${importedEducation.length} education entries!`);
      
      // Clear inputs
      setLinkedinUrl('');
      setPastedText('');
      
    } catch (err: any) {
      console.error(err);
      setImportStatus('error');
      setImportFeedback(err.message || 'An unexpected error occurred during the LinkedIn import process.');
    } finally {
      setIsImporting(false);
    }
  };

  // Handle basics change
  const handleBasicsChange = (field: keyof typeof data.basics, value: string) => {
    onChange({
      ...data,
      basics: {
        ...data.basics,
        [field]: value
      }
    });
  };

  // --- EXPERIENCE FUNCTIONS ---
  const handleExperienceChange = (id: string, field: keyof Omit<Experience, 'id'>, value: string) => {
    const updatedExp = data.experience.map(exp => {
      if (exp.id === id) {
        return { ...exp, [field]: value };
      }
      return exp;
    });
    onChange({ ...data, experience: updatedExp });
  };

  const addExperience = () => {
    const newExp: Experience = {
      id: `exp-${Date.now()}`,
      role: '',
      company: '',
      duration: '',
      description: ''
    };
    onChange({ ...data, experience: [...data.experience, newExp] });
  };

  const removeExperience = (id: string) => {
    const filteredExp = data.experience.filter(exp => exp.id !== id);
    onChange({ ...data, experience: filteredExp });
  };

  // --- EDUCATION FUNCTIONS ---
  const handleEducationChange = (id: string, field: keyof Omit<Education, 'id'>, value: string) => {
    const updatedEdu = data.education.map(edu => {
      if (edu.id === id) {
        return { ...edu, [field]: value };
      }
      return edu;
    });
    onChange({ ...data, education: updatedEdu });
  };

  const addEducation = () => {
    const newEdu: Education = {
      id: `edu-${Date.now()}`,
      degree: '',
      school: '',
      year: '',
      description: ''
    };
    onChange({ ...data, education: [...data.education, newEdu] });
  };

  const removeEducation = (id: string) => {
    const filteredEdu = data.education.filter(edu => edu.id !== id);
    onChange({ ...data, education: filteredEdu });
  };

  // --- SKILLS FUNCTIONS ---
  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const skill = newSkill.trim();
    if (skill && !data.skills.includes(skill)) {
      onChange({ ...data, skills: [...data.skills, skill] });
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    const filteredSkills = data.skills.filter(s => s !== skillToRemove);
    onChange({ ...data, skills: filteredSkills });
  };

  // Helper to switch templates
  const handleTemplateChange = (template: 'modern' | 'minimal' | 'classic' | 'editorial') => {
    onChange({ ...data, selectedTemplate: template });
  };

  return (
    <div className="flex flex-col h-full bg-white/60 backdrop-blur-xl border border-slate-200/80 rounded-3xl shadow-xl overflow-hidden">
      {/* Form Header */}
      <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/50">
        <div>
          <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Resume Content
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">Fill in your professional achievements</p>
        </div>

        {/* Save Status & Supabase Sync Badge */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold">
            {saveStatus === 'saving' && (
              <span className="flex items-center gap-1 text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 bg-blue-600 rounded-full animate-ping"></span>
                Saving...
              </span>
            )}
            {saveStatus === 'saved' && (
              <span className="flex items-center gap-1 text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Saved
              </span>
            )}
            {saveStatus === 'error' && (
              <span className="flex items-center gap-1 text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded-full">
                <AlertCircle className="w-3.5 h-3.5" />
                Error
              </span>
            )}
            {saveStatus === 'idle' && (
              <span className="flex items-center gap-1 text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                Ready
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 text-[11px] font-semibold" title="Supabase Live Sync Backup Status">
            {supabaseStatus === 'syncing' && (
              <span className="flex items-center gap-1 text-indigo-600 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full">
                <Database className="w-3 h-3 animate-pulse text-indigo-500" />
                Syncing Supabase...
              </span>
            )}
            {supabaseStatus === 'synced' && (
              <span className="flex items-center gap-1 text-teal-600 bg-teal-50 border border-teal-100 px-2 py-0.5 rounded-full">
                <Database className="w-3 h-3 text-teal-500" />
                Supabase Synced
              </span>
            )}
            {supabaseStatus === 'error' && (
              <span className="flex items-center gap-1 text-amber-600 bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full" title="Create a 'resumes' table in your Supabase dashboard to enable live sync backups.">
                <Database className="w-3 h-3 text-amber-500 animate-bounce" />
                Supabase Setup Active
              </span>
            )}
            {supabaseStatus === 'idle' && (
              <span className="flex items-center gap-1 text-slate-400 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-full">
                <Database className="w-3 h-3 text-slate-300" />
                Supabase Idle
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex border-b border-slate-100 p-2 gap-1 bg-slate-50/20 shrink-0">
        <button
          onClick={() => setActiveTab('basics')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-xs transition-all cursor-pointer ${
            activeTab === 'basics'
              ? 'bg-white text-primary shadow-sm border border-slate-200/50'
              : 'text-slate-500 hover:text-slate-700 hover:bg-white/40'
          }`}
        >
          <User className="w-4 h-4" />
          Basics
        </button>
        <button
          onClick={() => setActiveTab('experience')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-xs transition-all cursor-pointer ${
            activeTab === 'experience'
              ? 'bg-white text-primary shadow-sm border border-slate-200/50'
              : 'text-slate-500 hover:text-slate-700 hover:bg-white/40'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          Experience
        </button>
        <button
          onClick={() => setActiveTab('education')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-xs transition-all cursor-pointer ${
            activeTab === 'education'
              ? 'bg-white text-primary shadow-sm border border-slate-200/50'
              : 'text-slate-500 hover:text-slate-700 hover:bg-white/40'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          Education
        </button>
        <button
          onClick={() => setActiveTab('skills')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-xs transition-all cursor-pointer ${
            activeTab === 'skills'
              ? 'bg-white text-primary shadow-sm border border-slate-200/50'
              : 'text-slate-500 hover:text-slate-700 hover:bg-white/40'
          }`}
        >
          <Code className="w-4 h-4" />
          Design
        </button>
        <button
          onClick={() => setActiveTab('jobs')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl font-semibold text-xs transition-all cursor-pointer ${
            activeTab === 'jobs'
              ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/50'
              : 'text-slate-500 hover:text-slate-700 hover:bg-white/40'
          }`}
        >
          <Sparkles className="w-4 h-4 text-indigo-500" />
          Jobs
        </button>
      </div>

      {/* Scrollable Form Body */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 max-h-[calc(100vh-250px)]">
        
        {/* --- BASICS TAB --- */}
        {activeTab === 'basics' && (
          <div className="space-y-5 fade-in-up">
            {/* LinkedIn Quick Import Section */}
            <div className="bg-gradient-to-br from-indigo-50/50 to-blue-50/30 border border-indigo-100/80 rounded-2xl p-4 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-indigo-600 text-white rounded-xl shadow-md shadow-indigo-500/10">
                    <Linkedin className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      LinkedIn Quick Import
                      <span className="text-[9px] bg-indigo-100 text-indigo-700 font-extrabold px-1.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-0.5">
                        <Sparkles className="w-2.5 h-2.5 animate-pulse" /> AI Powered
                      </span>
                    </h4>
                    <p className="text-[10px] text-slate-500 font-medium">Auto-fill experience, education & skills in seconds</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowImportPanel(!showImportPanel)}
                  className="px-3 py-1.5 bg-white border border-indigo-100 text-indigo-700 hover:bg-indigo-50 font-bold text-xs rounded-xl shadow-sm transition-all duration-150 cursor-pointer"
                >
                  {showImportPanel ? 'Hide Importer' : 'Open Importer'}
                </button>
              </div>

              {showImportPanel && (
                <div className="mt-4 pt-4 border-t border-indigo-100/50 space-y-4">
                  {/* Mode Selector */}
                  <div className="flex gap-1 bg-slate-150/80 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => { setImportMode('url'); setImportStatus('idle'); setImportFeedback(''); }}
                      className={`flex-1 text-center py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        importMode === 'url' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-800'
                      }`}
                    >
                      Profile URL
                    </button>
                    <button
                      type="button"
                      onClick={() => { setImportMode('text'); setImportStatus('idle'); setImportFeedback(''); }}
                      className={`flex-1 text-center py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        importMode === 'text' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-600 hover:text-slate-800'
                      }`}
                    >
                      Paste Text / CV
                    </button>
                  </div>

                  {/* URL Input */}
                  {importMode === 'url' && (
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold text-slate-700">LinkedIn Profile URL</label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                          <Linkedin className="w-3.5 h-3.5" />
                        </span>
                        <input
                          type="text"
                          value={linkedinUrl}
                          onChange={(e) => setLinkedinUrl(e.target.value)}
                          placeholder="e.g. https://www.linkedin.com/in/alex-rivera"
                          className="w-full pl-9 pr-3.5 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-all text-xs text-slate-800 placeholder-slate-400"
                        />
                      </div>
                    </div>
                  )}

                  {/* Text Paste Input */}
                  {importMode === 'text' && (
                    <div className="space-y-1.5">
                      <label className="block text-[11px] font-bold text-slate-700">Paste Profile Details or CV Export</label>
                      <textarea
                        value={pastedText}
                        onChange={(e) => setPastedText(e.target.value)}
                        placeholder="Paste your LinkedIn profile PDF export text, experience section, or full CV details here..."
                        rows={4}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-indigo-100 transition-all text-xs text-slate-800 placeholder-slate-400 resize-y"
                      />
                    </div>
                  )}

                  {/* Merge or Overwrite Selector */}
                  <div className="grid grid-cols-2 gap-3 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <div>
                      <span className="block text-[10px] font-bold text-slate-600 mb-1">Import Strategy</span>
                      <div className="flex gap-2">
                        <label className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="radio"
                            name="mergeType"
                            checked={importMergeType === 'merge'}
                            onChange={() => setImportMergeType('merge')}
                            className="text-indigo-600 focus:ring-indigo-500"
                          />
                          Merge & Add
                        </label>
                        <label className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-700 cursor-pointer">
                          <input
                            type="radio"
                            name="mergeType"
                            checked={importMergeType === 'overwrite'}
                            onChange={() => setImportMergeType('overwrite')}
                            className="text-indigo-600 focus:ring-indigo-500"
                          />
                          Replace All
                        </label>
                      </div>
                    </div>
                    <div className="text-[9px] text-slate-400 flex items-center leading-normal">
                      {importMergeType === 'merge' 
                        ? "Adds imported data without deleting your existing resume entries."
                        : "WARNING: Overwrites and deletes all current experiences and educations with the imported profile."
                      }
                    </div>
                  </div>

                  {/* Action Button & Status feedback */}
                  <div className="space-y-2">
                    <button
                      type="button"
                      disabled={isImporting}
                      onClick={handleLinkedInImport}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md shadow-indigo-500/15 flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isImporting ? (
                        <>
                          <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                          Gemini AI is parsing details...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          Start Importing Profile
                        </>
                      )}
                    </button>

                    {importStatus === 'success' && (
                      <div className="flex items-start gap-1.5 bg-emerald-50 border border-emerald-100 text-emerald-800 p-2.5 rounded-xl text-[10px] font-medium leading-normal">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{importFeedback}</span>
                      </div>
                    )}

                    {importStatus === 'error' && (
                      <div className="flex items-start gap-1.5 bg-red-50 border border-red-100 text-red-800 p-2.5 rounded-xl text-[10px] font-medium leading-normal">
                        <AlertCircle className="w-3.5 h-3.5 text-red-600 shrink-0 mt-0.5" />
                        <span>{importFeedback}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <h3 className="text-sm font-bold text-slate-800 pb-1 border-b border-slate-100 flex items-center gap-2">
              <User className="w-4 h-4 text-primary" /> Personal Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={data.basics.name}
                  onChange={(e) => handleBasicsChange('name', e.target.value)}
                  placeholder="John Doe"
                  className={`w-full px-3.5 py-2.5 bg-white/80 border ${
                    validationErrors.name ? 'border-red-400 focus:ring-red-200' : 'border-slate-200 focus:ring-primary/20'
                  } rounded-xl focus:outline-none focus:ring-4 transition-all text-sm text-slate-800 placeholder-slate-400`}
                />
                {validationErrors.name && (
                  <p className="text-[11px] text-red-500 mt-1 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {validationErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    value={data.basics.email}
                    onChange={(e) => handleBasicsChange('email', e.target.value)}
                    placeholder="john@example.com"
                    className={`w-full pl-9 pr-3.5 py-2.5 bg-white/80 border ${
                      validationErrors.email ? 'border-red-400 focus:ring-red-200' : 'border-slate-200 focus:ring-primary/20'
                    } rounded-xl focus:outline-none focus:ring-4 transition-all text-sm text-slate-800 placeholder-slate-400`}
                  />
                </div>
                {validationErrors.email && (
                  <p className="text-[11px] text-red-500 mt-1 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> {validationErrors.email}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    value={data.basics.phone}
                    onChange={(e) => handleBasicsChange('phone', e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-white/80 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all text-sm text-slate-800 placeholder-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  LinkedIn URL
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                    <Linkedin className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    value={data.basics.linkedin}
                    onChange={(e) => handleBasicsChange('linkedin', e.target.value)}
                    placeholder="linkedin.com/in/username"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-white/80 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all text-sm text-slate-800 placeholder-slate-400"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  GitHub Profile URL
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                    <Github className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    value={data.basics.github}
                    onChange={(e) => handleBasicsChange('github', e.target.value)}
                    placeholder="github.com/username"
                    className="w-full pl-9 pr-3.5 py-2.5 bg-white/80 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all text-sm text-slate-800 placeholder-slate-400"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Professional Summary
                </label>
                <textarea
                  value={data.basics.summary}
                  onChange={(e) => handleBasicsChange('summary', e.target.value)}
                  placeholder="Summarize your professional profile and career goals..."
                  rows={4}
                  className="w-full px-3.5 py-2.5 bg-white/80 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all text-sm text-slate-800 placeholder-slate-400 resize-y"
                />
                {onOpenHealthCheck && (
                  <div className="flex justify-between items-center mt-2 px-1">
                    <p className="text-[11px] text-slate-400 font-medium">✨ Need impact-driven phrases or metric suggestions?</p>
                    <button
                      type="button"
                      onClick={onOpenHealthCheck}
                      className="text-xs text-indigo-600 hover:text-indigo-700 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      Get AI Suggestions
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- EXPERIENCE TAB --- */}
        {activeTab === 'experience' && (
          <div className="space-y-5 fade-in-up">
            <div className="flex items-center justify-between pb-1 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-primary" /> Professional Experience
              </h3>
              <button
                type="button"
                onClick={addExperience}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 hover:border-primary/50 text-slate-600 hover:text-primary hover:bg-primary/5 font-semibold text-xs transition-colors cursor-pointer shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" /> Add New
              </button>
            </div>

            {data.experience.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-2xl">
                <Briefcase className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs text-slate-400 font-medium">No experience added yet.</p>
                <button
                  type="button"
                  onClick={addExperience}
                  className="mt-2 text-xs font-bold text-primary hover:underline cursor-pointer"
                >
                  Add your first job
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {data.experience.map((exp, index) => (
                  <div 
                    key={exp.id} 
                    className="p-5 bg-white/50 border border-slate-150 rounded-2xl relative group hover:shadow-md hover:bg-white transition-all duration-250"
                  >
                    <button
                      type="button"
                      onClick={() => removeExperience(exp.id)}
                      className="absolute top-4 right-4 p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors opacity-80 group-hover:opacity-100 cursor-pointer"
                      title="Remove job"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <span className="inline-block px-2 py-0.5 bg-slate-100 text-[10px] text-slate-500 font-bold rounded-md mb-4">
                      Position #{index + 1}
                    </span>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Role / Title
                        </label>
                        <input
                          type="text"
                          value={exp.role}
                          onChange={(e) => handleExperienceChange(exp.id, 'role', e.target.value)}
                          placeholder="e.g. Senior Frontend Engineer"
                          className="w-full px-3 py-2 bg-white/80 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all text-sm text-slate-800"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Company Name
                        </label>
                        <input
                          type="text"
                          value={exp.company}
                          onChange={(e) => handleExperienceChange(exp.id, 'company', e.target.value)}
                          placeholder="e.g. Acme Corp"
                          className="w-full px-3 py-2 bg-white/80 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all text-sm text-slate-800"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Duration (e.g. 2021 - Present)
                        </label>
                        <input
                          type="text"
                          value={exp.duration}
                          onChange={(e) => handleExperienceChange(exp.id, 'duration', e.target.value)}
                          placeholder="e.g. Jan 2020 - Dec 2022"
                          className="w-full px-3 py-2 bg-white/80 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all text-sm text-slate-800"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Key Achievements / Description
                        </label>
                        <textarea
                          value={exp.description}
                          onChange={(e) => handleExperienceChange(exp.id, 'description', e.target.value)}
                          placeholder="Describe your role, skills applied, and concrete metrics achieved..."
                          rows={3}
                          className="w-full px-3 py-2 bg-white/80 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all text-sm text-slate-800 resize-y"
                        />
                        {onOpenHealthCheck && (
                          <div className="flex justify-between items-center mt-2 px-1">
                            <p className="text-[11px] text-slate-400 font-medium">📈 Try adding metrics or action-oriented verbs.</p>
                            <button
                              type="button"
                              onClick={onOpenHealthCheck}
                              className="text-xs text-indigo-600 hover:text-indigo-700 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3" />
                              Improve Phrasing
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- EDUCATION TAB --- */}
        {activeTab === 'education' && (
          <div className="space-y-5 fade-in-up">
            <div className="flex items-center justify-between pb-1 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-primary" /> Educational History
              </h3>
              <button
                type="button"
                onClick={addEducation}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-slate-200 hover:border-primary/50 text-slate-600 hover:text-primary hover:bg-primary/5 font-semibold text-xs transition-colors cursor-pointer shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" /> Add New
              </button>
            </div>

            {data.education.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-2xl">
                <GraduationCap className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs text-slate-400 font-medium">No education added yet.</p>
                <button
                  type="button"
                  onClick={addEducation}
                  className="mt-2 text-xs font-bold text-primary hover:underline cursor-pointer"
                >
                  Add your first school
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {data.education.map((edu, index) => (
                  <div 
                    key={edu.id} 
                    className="p-5 bg-white/50 border border-slate-150 rounded-2xl relative group hover:shadow-md hover:bg-white transition-all duration-250"
                  >
                    <button
                      type="button"
                      onClick={() => removeEducation(edu.id)}
                      className="absolute top-4 right-4 p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors opacity-80 group-hover:opacity-100 cursor-pointer"
                      title="Remove school"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <span className="inline-block px-2 py-0.5 bg-slate-100 text-[10px] text-slate-500 font-bold rounded-md mb-4">
                      School #{index + 1}
                    </span>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Degree / Certificate
                        </label>
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) => handleEducationChange(edu.id, 'degree', e.target.value)}
                          placeholder="e.g. B.S. in Software Engineering"
                          className="w-full px-3 py-2 bg-white/80 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all text-sm text-slate-800"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          School / Institution
                        </label>
                        <input
                          type="text"
                          value={edu.school}
                          onChange={(e) => handleEducationChange(edu.id, 'school', e.target.value)}
                          placeholder="e.g. Stanford University"
                          className="w-full px-3 py-2 bg-white/80 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all text-sm text-slate-800"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Year (e.g. 2018 - 2022)
                        </label>
                        <input
                          type="text"
                          value={edu.year}
                          onChange={(e) => handleEducationChange(edu.id, 'year', e.target.value)}
                          placeholder="e.g. 2016 - 2020"
                          className="w-full px-3 py-2 bg-white/80 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all text-sm text-slate-800"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Description (Optional)
                        </label>
                        <textarea
                          value={edu.description}
                          onChange={(e) => handleEducationChange(edu.id, 'description', e.target.value)}
                          placeholder="e.g. Graduated with Honors. Special focus in Web Technologies..."
                          rows={2}
                          className="w-full px-3 py-2 bg-white/80 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all text-sm text-slate-800 resize-y"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- DESIGN & SKILLS TAB --- */}
        {activeTab === 'skills' && (
          <div className="space-y-6 fade-in-up">
            
            {/* TEMPLATE PICKER */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-800 pb-1 border-b border-slate-100">
                Choose Design Template
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'modern', name: 'Modern Blue', desc: 'Vibrant clean sidebar' },
                  { id: 'minimal', name: 'Pure Minimal', desc: 'Sleek, elegant spacing' },
                  { id: 'classic', name: 'Executive Classic', desc: 'Traditional corporate look' },
                  { id: 'editorial', name: 'Serif Editorial', desc: 'Beautiful serif typography' }
                ].map(tmpl => (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => handleTemplateChange(tmpl.id as any)}
                    className={`p-4 rounded-2xl text-left border-2 transition-all cursor-pointer ${
                      data.selectedTemplate === tmpl.id
                        ? 'border-primary bg-primary/5 shadow-sm'
                        : 'border-slate-200 bg-white/50 hover:bg-white hover:border-slate-300'
                    }`}
                  >
                    <p className={`text-xs font-bold ${data.selectedTemplate === tmpl.id ? 'text-primary' : 'text-slate-800'}`}>
                      {tmpl.name}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{tmpl.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* SKILLS CHIPS */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-800 pb-1 border-b border-slate-100">
                Skills & Keywords
              </h3>

              <form onSubmit={handleAddSkill} className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="e.g. React, Project Management..."
                  className="flex-1 px-3 py-2 bg-white/80 border border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-primary/20 transition-all text-sm text-slate-800 placeholder-slate-400"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-primary text-white font-bold text-xs rounded-xl hover:bg-primary-fixed-dim hover:text-on-primary-fixed-variant transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </form>

              <div className="flex flex-wrap gap-1.5">
                {data.skills.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">No skills added yet.</p>
                ) : (
                  data.skills.map(skill => (
                    <span 
                      key={skill}
                      className="inline-flex items-center gap-1 pl-3 pr-2 py-1.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 hover:text-slate-900 text-xs font-medium rounded-full transition-colors cursor-default"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        className="p-0.5 hover:bg-slate-300/60 rounded-full text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                        title="Remove skill"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- AI JOBS RECOMMENDATIONS --- */}
        {activeTab === 'jobs' && (
          <div className="space-y-6 fade-in-up">
            <div className="p-4 bg-gradient-to-tr from-indigo-50 to-violet-50 border border-indigo-100/60 rounded-2xl">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Resume Marketability
              </h3>
              <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                Your resume is matched against active jobs on the right. Modify your details, experience, or skills on other tabs to see scores update in real-time.
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="p-3 bg-white border border-indigo-100/30 rounded-xl text-center shadow-sm">
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Matched Roles</p>
                  <p className="text-lg font-black text-indigo-600 mt-1">9 Active</p>
                </div>
                <div className="p-3 bg-white border border-indigo-100/30 rounded-xl text-center shadow-sm">
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Top Match Rate</p>
                  <p className="text-lg font-black text-emerald-600 mt-1">
                    {(() => {
                      const matches = calculateJobMatches(data, SAMPLE_JOBS);
                      const maxScore = matches.length > 0 ? Math.max(...matches.map(m => m.score)) : 0;
                      return `${maxScore}%`;
                    })()}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-800 pb-1 border-b border-slate-100">
                Skills Demand & Insights
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Add high-demand keywords to your <strong>Design</strong> tab (Skills section) to instantly boost your matching scores:
              </p>

              <div className="space-y-2">
                {[
                  { skill: 'React', count: 5, boost: '+15% Boost' },
                  { skill: 'TypeScript', count: 4, boost: '+12% Boost' },
                  { skill: 'Node.js', count: 3, boost: '+10% Boost' },
                  { skill: 'AWS', count: 3, boost: '+8% Boost' }
                ].map((item, idx) => {
                  const hasIt = data.skills.some(s => s.toLowerCase().trim() === item.skill.toLowerCase());
                  return (
                    <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 border border-slate-200/50 rounded-xl">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${hasIt ? 'bg-emerald-500' : 'bg-amber-400'}`}></span>
                        <span className="text-xs font-bold text-slate-700">{item.skill}</span>
                        <span className="text-[10px] text-slate-400 font-medium">({item.count} jobs)</span>
                      </div>
                      {hasIt ? (
                        <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Added
                        </span>
                      ) : (
                        <span className="text-[10px] text-indigo-600 font-bold bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full">
                          {item.boost}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-150 rounded-2xl">
              <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1">💡 Tips to Stand Out</h4>
              <ul className="list-disc list-inside text-[11px] text-slate-500 mt-2 space-y-1.5 pl-0.5">
                <li>List <strong>quantifiable metrics</strong> (like "$100k saved" or "30% faster load") in job roles.</li>
                <li>Keep details up to date; matches react in real-time.</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
