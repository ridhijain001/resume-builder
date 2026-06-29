import { Mail, Phone, Linkedin, Github, Globe, ZoomIn, ZoomOut, RotateCcw, MessageSquare, CheckCircle2, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { ResumeData, ReviewerComment } from '../types';

interface ResumePreviewProps {
  data: ResumeData;
  comments?: ReviewerComment[];
  onAcceptComment?: (commentId: string, section: string, targetId?: string, text?: string) => void;
  onRejectComment?: (commentId: string) => void;
  privacySettings?: {
    hideContactInfo?: boolean;
    hiddenSections?: string[];
  };
}

export default function ResumePreview({ 
  data, 
  comments, 
  onAcceptComment, 
  onRejectComment, 
  privacySettings 
}: ResumePreviewProps) {
  const [scale, setScale] = useState(85); // zoom scale percentage (60% to 120%)

  const { basics: originalBasics, education: originalEducation, experience: originalExperience, skills: originalSkills, selectedTemplate } = data;

  // Intercept data for privacy settings
  const hideContactInfo = privacySettings?.hideContactInfo;
  const hiddenSections = privacySettings?.hiddenSections || [];

  const basics = {
    ...originalBasics,
    email: hideContactInfo ? (originalBasics.email ? '••••••••@••••••••.com' : '') : originalBasics.email,
    phone: hideContactInfo ? (originalBasics.phone ? '•••-•••-••••' : '') : originalBasics.phone,
    linkedin: hideContactInfo ? (originalBasics.linkedin ? 'linkedin.com/in/••••••••' : '') : originalBasics.linkedin,
    github: hideContactInfo ? (originalBasics.github ? 'github.com/••••••••' : '') : originalBasics.github,
  };

  const education = hiddenSections.includes('education') ? [] : originalEducation;
  const experience = hiddenSections.includes('experience') ? [] : originalExperience;
  const skills = hiddenSections.includes('skills') ? [] : originalSkills;
  if (hiddenSections.includes('summary')) {
    basics.summary = '';
  }

  // Zoom helpers
  const handleZoomIn = () => setScale(prev => Math.min(prev + 5, 120));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 5, 65));
  const handleResetZoom = () => setScale(85);

  // Template Styles:
  // 1. MODERN: Vibrant modern sidebar, 2-column layout
  // 2. MINIMAL: Sleek, high-contrast, centered spacing, full width
  // 3. CLASSIC: Executive corporate, structured horizontal rules
  // 4. EDITORIAL: High-end serif, generous negative space

  const renderTemplateContent = () => {
    switch (selectedTemplate) {
      case 'minimal':
        return (
          <div className="font-sans text-slate-800 p-12 h-full flex flex-col justify-between">
            <div>
              {/* Header */}
              <div className="text-center pb-8 border-b border-slate-200">
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 uppercase">
                  {basics.name || 'Your Name'}
                </h1>
                <p className="text-sm font-semibold text-slate-500 tracking-wider mt-1">
                  {experience[0]?.role || 'Professional Title'}
                </p>
                <div className="flex flex-wrap justify-center gap-y-1 gap-x-4 text-xs text-slate-500 mt-4">
                  {basics.email && (
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      {basics.email}
                    </span>
                  )}
                  {basics.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      {basics.phone}
                    </span>
                  )}
                  {basics.linkedin && (
                    <span className="flex items-center gap-1">
                      <Linkedin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      {basics.linkedin}
                    </span>
                  )}
                  {basics.github && (
                    <span className="flex items-center gap-1">
                      <Github className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      {basics.github}
                    </span>
                  )}
                </div>
              </div>

              {/* Summary */}
              {basics.summary && (
                <div className="py-6 border-b border-slate-100">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                    Professional Statement
                  </h2>
                  <p className="text-[12px] text-slate-600 leading-relaxed text-justify">
                    {basics.summary}
                  </p>
                </div>
              )}

              {/* Work Experience */}
              {experience.length > 0 && (
                <div className="py-6 border-b border-slate-100">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">
                    Experience
                  </h2>
                  <div className="space-y-5">
                    {experience.map(exp => (
                      <div key={exp.id} className="grid grid-cols-1 md:grid-cols-4 gap-2">
                        <div className="text-[11px] font-bold text-slate-500">
                          {exp.duration || 'Duration'}
                        </div>
                        <div className="md:col-span-3">
                          <h3 className="text-xs font-bold text-slate-950">
                            {exp.role || 'Role Title'}
                          </h3>
                          <p className="text-[11px] text-primary/80 font-semibold">
                            {exp.company || 'Company Name'}
                          </p>
                          <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">
                            {exp.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Education */}
              {education.length > 0 && (
                <div className="py-6 border-b border-slate-100">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">
                    Education
                  </h2>
                  <div className="space-y-4">
                    {education.map(edu => (
                      <div key={edu.id} className="grid grid-cols-1 md:grid-cols-4 gap-2">
                        <div className="text-[11px] font-bold text-slate-500">
                          {edu.year || 'Year'}
                        </div>
                        <div className="md:col-span-3">
                          <h3 className="text-xs font-bold text-slate-950">
                            {edu.degree || 'Degree/Certificate'}
                          </h3>
                          <p className="text-[11px] text-slate-500 font-semibold">
                            {edu.school || 'School Name'}
                          </p>
                          {edu.description && (
                            <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                              {edu.description}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Skills */}
            {skills.length > 0 && (
              <div className="pt-6">
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2.5">
                  Core Expertise
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map(skill => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 bg-slate-100 text-slate-700 text-[10px] font-semibold rounded-md border border-slate-200/40"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'classic':
        return (
          <div className="font-sans text-slate-800 p-12 h-full flex flex-col justify-between">
            <div>
              {/* Header */}
              <div className="pb-6 border-b-2 border-primary">
                <div className="flex justify-between items-end">
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                      {basics.name || 'Your Name'}
                    </h1>
                    <p className="text-xs font-semibold text-primary uppercase tracking-widest mt-1">
                      {experience[0]?.role || 'Professional Title'}
                    </p>
                  </div>
                  <div className="text-right text-[10px] text-slate-600 space-y-0.5">
                    {basics.email && <p className="font-medium">{basics.email}</p>}
                    {basics.phone && <p>{basics.phone}</p>}
                    {basics.linkedin && <p>{basics.linkedin}</p>}
                    {basics.github && <p>{basics.github}</p>}
                  </div>
                </div>
              </div>

              {/* Summary */}
              {basics.summary && (
                <div className="py-5">
                  <p className="text-[11px] text-slate-700 leading-relaxed italic">
                    {basics.summary}
                  </p>
                </div>
              )}

              {/* Work Experience */}
              {experience.length > 0 && (
                <div className="py-4">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-3">
                    Professional Experience
                  </h2>
                  <div className="space-y-4">
                    {experience.map(exp => (
                      <div key={exp.id}>
                        <div className="flex justify-between items-center">
                          <h3 className="text-xs font-bold text-slate-950">
                            {exp.role || 'Role Title'}
                          </h3>
                          <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                            {exp.duration || 'Duration'}
                          </span>
                        </div>
                        <p className="text-[11px] text-primary font-bold">
                          {exp.company || 'Company Name'}
                        </p>
                        <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">
                          {exp.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Education */}
              {education.length > 0 && (
                <div className="py-4">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-3">
                    Education
                  </h2>
                  <div className="space-y-3">
                    {education.map(edu => (
                      <div key={edu.id}>
                        <div className="flex justify-between items-center">
                          <h3 className="text-xs font-bold text-slate-950">
                            {edu.degree || 'Degree/Certificate'}
                          </h3>
                          <span className="text-[10px] font-bold text-slate-500">
                            {edu.year || 'Year'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-600 font-semibold">
                          {edu.school || 'School Name'}
                        </p>
                        {edu.description && (
                          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                            {edu.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Skills */}
            {skills.length > 0 && (
              <div className="pt-4 border-t border-slate-200">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">
                  Skills & Expertise
                </h2>
                <div className="flex flex-wrap gap-2">
                  {skills.map(skill => (
                    <span
                      key={skill}
                      className="px-2 py-0.5 bg-slate-50 text-slate-700 text-[10px] font-semibold border border-slate-200"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'editorial':
        return (
          <div className="font-serif text-slate-800 p-12 h-full flex flex-col justify-between">
            <div>
              {/* Header */}
              <div className="text-center pb-8 border-b border-amber-900/10">
                <h1 className="text-4xl font-normal tracking-tight text-slate-950">
                  {basics.name || 'Your Name'}
                </h1>
                <p className="text-xs font-sans font-semibold text-amber-800 uppercase tracking-widest mt-2">
                  {experience[0]?.role || 'Professional Title'}
                </p>
                <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 font-sans text-[10px] text-slate-500 mt-4">
                  {basics.email && <span>{basics.email}</span>}
                  {basics.phone && <span>{basics.phone}</span>}
                  {basics.linkedin && <span>{basics.linkedin}</span>}
                  {basics.github && <span>{basics.github}</span>}
                </div>
              </div>

              {/* Summary */}
              {basics.summary && (
                <div className="py-6 border-b border-amber-900/10 text-center px-6">
                  <p className="text-[11px] text-slate-600 leading-relaxed italic">
                    "{basics.summary}"
                  </p>
                </div>
              )}

              {/* Work Experience */}
              {experience.length > 0 && (
                <div className="py-6 border-b border-amber-900/10">
                  <h2 className="font-sans text-xs font-bold uppercase tracking-widest text-amber-900 mb-4 text-center">
                    Professional Experience
                  </h2>
                  <div className="space-y-6">
                    {experience.map(exp => (
                      <div key={exp.id} className="space-y-1">
                        <div className="flex justify-between items-baseline font-sans">
                          <h3 className="font-serif text-[13px] font-bold text-slate-950">
                            {exp.role || 'Role Title'}
                          </h3>
                          <span className="text-[10px] text-slate-500">
                            {exp.duration || 'Duration'}
                          </span>
                        </div>
                        <p className="font-sans text-[10px] text-amber-800 font-bold uppercase tracking-wider">
                          {exp.company || 'Company Name'}
                        </p>
                        <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed text-justify">
                          {exp.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Education */}
              {education.length > 0 && (
                <div className="py-6">
                  <h2 className="font-sans text-xs font-bold uppercase tracking-widest text-amber-900 mb-4 text-center">
                    Education & Credentials
                  </h2>
                  <div className="space-y-4">
                    {education.map(edu => (
                      <div key={edu.id} className="space-y-1">
                        <div className="flex justify-between items-baseline font-sans">
                          <h3 className="font-serif text-[12px] font-bold text-slate-950">
                            {edu.degree || 'Degree/Certificate'}
                          </h3>
                          <span className="text-[10px] text-slate-500">
                            {edu.year || 'Year'}
                          </span>
                        </div>
                        <p className="font-sans text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                          {edu.school || 'School Name'}
                        </p>
                        {edu.description && (
                          <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                            {edu.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Skills */}
            {skills.length > 0 && (
              <div className="pt-6 border-t border-amber-900/10 text-center">
                <h2 className="font-sans text-xs font-bold uppercase tracking-widest text-amber-900 mb-2">
                  Key Skills
                </h2>
                <div className="flex flex-wrap justify-center gap-x-2 gap-y-1 text-sans text-[10px] text-slate-700">
                  {skills.map((skill, index) => (
                    <span key={skill} className="flex items-center">
                      {skill}
                      {index < skills.length - 1 && <span className="mx-1.5 text-amber-800/40">•</span>}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 'modern':
      default:
        return (
          <div className="font-sans text-slate-800 h-full flex">
            {/* Sidebar Left */}
            <div className="w-[30%] bg-slate-900 text-white p-8 flex flex-col justify-between">
              <div>
                {/* Profile Title */}
                <div className="mb-8">
                  <h1 className="text-xl font-extrabold tracking-tight text-white leading-tight">
                    {basics.name || 'Your Name'}
                  </h1>
                  <p className="text-[10px] font-bold text-accent-blue tracking-widest uppercase mt-1">
                    {experience[0]?.role || 'Professional Title'}
                  </p>
                </div>

                {/* Contact */}
                <div className="space-y-4 mb-8">
                  <h2 className="text-[9px] font-extrabold text-accent-blue uppercase tracking-widest border-b border-white/10 pb-1.5">
                    Contact
                  </h2>
                  <div className="space-y-3 text-[10px] text-slate-300">
                    {basics.email && (
                      <div className="flex items-center gap-2">
                        <Mail className="w-3 h-3 text-accent-blue shrink-0" />
                        <span className="truncate" title={basics.email}>{basics.email}</span>
                      </div>
                    )}
                    {basics.phone && (
                      <div className="flex items-center gap-2">
                        <Phone className="w-3 h-3 text-accent-blue shrink-0" />
                        <span>{basics.phone}</span>
                      </div>
                    )}
                    {basics.linkedin && (
                      <div className="flex items-center gap-2">
                        <Linkedin className="w-3 h-3 text-accent-blue shrink-0" />
                        <span className="truncate" title={basics.linkedin}>{basics.linkedin}</span>
                      </div>
                    )}
                    {basics.github && (
                      <div className="flex items-center gap-2">
                        <Github className="w-3 h-3 text-accent-blue shrink-0" />
                        <span className="truncate" title={basics.github}>{basics.github}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Skills */}
                {skills.length > 0 && (
                  <div className="space-y-3">
                    <h2 className="text-[9px] font-extrabold text-accent-blue uppercase tracking-widest border-b border-white/10 pb-1.5">
                      Expertise
                    </h2>
                    <div className="flex flex-wrap gap-1">
                      {skills.map(skill => (
                        <span
                          key={skill}
                          className="px-2 py-0.5 bg-white/10 text-slate-200 text-[9px] rounded font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Tagline footer */}
              <div className="text-[8px] text-slate-500 font-medium">
                References available on request
              </div>
            </div>

            {/* Main Area Right */}
            <div className="w-[70%] bg-white p-8 flex flex-col justify-between">
              <div>
                {/* Summary */}
                {basics.summary && (
                  <div className="mb-6">
                    <h2 className="text-[10px] font-extrabold text-slate-900 uppercase tracking-wider mb-2 pb-1 border-b border-slate-100">
                      About Me
                    </h2>
                    <p className="text-[11px] text-slate-600 leading-relaxed text-justify">
                      {basics.summary}
                    </p>
                  </div>
                )}

                {/* Experience */}
                {experience.length > 0 && (
                  <div className="mb-6">
                    <h2 className="text-[10px] font-extrabold text-slate-900 uppercase tracking-wider mb-4 pb-1 border-b border-slate-100">
                      Professional Experience
                    </h2>
                    <div className="space-y-5">
                      {experience.map(exp => (
                        <div key={exp.id} className="relative pl-3.5 border-l-2 border-slate-100">
                          <span className="absolute left-[-5px] top-[4px] w-2.5 h-2.5 rounded-full bg-slate-300 border-2 border-white"></span>
                          <div className="flex justify-between items-baseline mb-0.5">
                            <h3 className="text-xs font-bold text-slate-950">
                              {exp.role || 'Role Title'}
                            </h3>
                            <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">
                              {exp.duration || 'Duration'}
                            </span>
                          </div>
                          <p className="text-[10px] text-primary font-bold mb-1.5">
                            {exp.company || 'Company Name'}
                          </p>
                          <p className="text-[11px] text-slate-600 leading-relaxed">
                            {exp.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Education */}
                {education.length > 0 && (
                  <div>
                    <h2 className="text-[10px] font-extrabold text-slate-900 uppercase tracking-wider mb-4 pb-1 border-b border-slate-100">
                      Education
                    </h2>
                    <div className="space-y-4">
                      {education.map(edu => (
                        <div key={edu.id} className="relative pl-3.5 border-l-2 border-slate-100">
                          <span className="absolute left-[-5px] top-[4px] w-2.5 h-2.5 rounded-full bg-slate-300 border-2 border-white"></span>
                          <div className="flex justify-between items-baseline mb-0.5">
                            <h3 className="text-xs font-bold text-slate-950">
                              {edu.degree || 'Degree/Certificate'}
                            </h3>
                            <span className="text-[9px] font-semibold text-slate-400">
                              {edu.year || 'Year'}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 font-bold mb-1">
                            {edu.school || 'School Name'}
                          </p>
                          {edu.description && (
                            <p className="text-[11px] text-slate-600 leading-relaxed">
                              {edu.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 border border-slate-200/60 rounded-3xl overflow-hidden relative shadow-inner">
      
      {/* Zoom / Settings controller */}
      <div className="px-6 py-4 bg-white/80 border-b border-slate-150 flex justify-between items-center z-10 select-none shrink-0 no-print">
        <span className="text-xs font-bold text-slate-600">A4 Live Paper Mockup</span>
        
        {/* Scale/Zoom Control */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleZoomOut}
            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            title="Zoom Out"
            disabled={scale <= 65}
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-[11px] font-bold text-slate-500 w-10 text-center">
            {scale}%
          </span>
          <button
            onClick={handleZoomIn}
            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            title="Zoom In"
            disabled={scale >= 120}
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <div className="h-4 w-px bg-slate-200 mx-1"></div>
          <button
            onClick={handleResetZoom}
            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-800 transition-colors cursor-pointer"
            title="Reset Zoom (85%)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* A4 Paper Container with Scroll */}
      <div className="flex-1 flex overflow-hidden bg-slate-100/50">
        <div className="flex-1 overflow-auto p-8 flex justify-center items-start no-scrollbar">
          {/* A4 page mockup element */}
          <div 
            id="resume-pdf-root"
            className="print-area shadow-2xl bg-white border border-slate-200 origin-top shrink-0 transition-all duration-150 ease-out select-text cursor-default relative"
            style={{
              width: '210mm',
              height: '297mm',
              transform: `scale(${scale / 100})`,
              marginBottom: `calc((297mm * (${scale / 100} - 1)) + 24px)`,
              marginRight: `calc(210mm * (${scale / 100} - 1) / 2)`,
              marginLeft: `calc(210mm * (${scale / 100} - 1) / 2)`
            }}
          >
            {renderTemplateContent()}

            {/* Comment indicators on resume page overlay */}
            {comments && comments.length > 0 && (
              <div className="absolute top-4 right-4 flex flex-col gap-1.5 z-10 print:hidden">
                <div className="bg-indigo-600 text-white text-[10px] font-extrabold px-2.5 py-1.5 rounded-xl shadow-lg flex items-center gap-1.5 animate-bounce">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{comments.length} Review Suggestions</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Comments Sidebar on the right */}
        {comments && comments.length > 0 && (
          <div className="w-80 border-l border-slate-200 bg-white flex flex-col h-full print:hidden">
            <div className="p-4 border-b border-slate-150 flex items-center justify-between bg-slate-50">
              <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-indigo-500" />
                Reviewer Comments
              </h4>
              <span className="bg-indigo-100 text-indigo-800 text-[10px] font-black px-2 py-0.5 rounded-full">
                {comments.length}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {comments.map((comment) => (
                <div 
                  key={comment.id} 
                  className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 shadow-sm space-y-2 relative hover:border-indigo-200 hover:shadow transition-all group"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-black tracking-wider uppercase bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded border border-indigo-100/50">
                      {comment.section}
                    </span>
                    <span className="text-[9px] font-bold text-slate-400">Feedback</span>
                  </div>

                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-slate-800">{comment.reviewerName}</p>
                    <p className="text-[10px] text-slate-400">{comment.reviewerEmail}</p>
                  </div>

                  <p className="text-xs text-slate-600 italic bg-white border border-slate-150 p-2.5 rounded-lg">
                    "{comment.comment}"
                  </p>

                  {comment.suggestedText && (
                    <div className="mt-3 pt-3 border-t border-slate-200 space-y-2">
                      <p className="text-[9px] font-black tracking-wider text-slate-400 uppercase">Suggested Rewrite:</p>
                      <p className="text-xs text-slate-800 bg-emerald-50/20 border border-emerald-150 p-2.5 rounded-lg leading-relaxed font-medium">
                        {comment.suggestedText}
                      </p>
                      <div className="flex gap-2 pt-1">
                        <button
                          onClick={() => onAcceptComment?.(comment.id, comment.section, comment.targetId, comment.suggestedText)}
                          className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-lg transition-colors cursor-pointer shadow-sm"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => onRejectComment?.(comment.id)}
                          className="py-1.5 px-2.5 border border-slate-200 hover:border-red-200 text-slate-500 hover:text-red-600 hover:bg-red-50 font-bold text-[10px] rounded-lg transition-colors cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  )}

                  {!comment.suggestedText && (
                    <button
                      onClick={() => onRejectComment?.(comment.id)}
                      className="w-full mt-2.5 py-1.5 border border-slate-200 hover:bg-white text-slate-500 hover:text-indigo-600 font-bold text-[10px] rounded-lg transition-colors cursor-pointer bg-slate-100"
                    >
                      Resolve Comment
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
