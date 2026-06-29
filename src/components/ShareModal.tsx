import React, { useState, useEffect } from 'react';
import { 
  X, Copy, Check, QrCode, Globe, Shield, Calendar, 
  Eye, Lock, EyeOff, Share2, Linkedin, Twitter, Mail, 
  MessageCircle, FileText, Download, BarChart3, Users, 
  Settings, CheckCircle2, AlertCircle, Plus, Sparkles, Send
} from 'lucide-react';
import { ResumeData, ReviewerComment } from '../types';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  resumeData: ResumeData;
  comments: ReviewerComment[];
  onAddComment: (comment: ReviewerComment) => void;
  privacySettings: {
    isPublic: boolean;
    isSearchable: boolean;
    hideContactInfo: boolean;
    hiddenSections: string[];
  };
  onUpdatePrivacy: (settings: any) => void;
  onTriggerPdfExport: () => void;
}

export default function ShareModal({
  isOpen,
  onClose,
  resumeData,
  comments,
  onAddComment,
  privacySettings,
  onUpdatePrivacy,
  onTriggerPdfExport
}: ShareModalProps) {
  const [activeTab, setActiveTab] = useState<'link' | 'analytics' | 'collaboration' | 'privacy'>('link');
  
  // URL Generation
  const [shareId] = useState(() => Math.random().toString(36).substring(2, 8));
  const shareUrl = `${window.location.origin}/r/${shareId}`;
  const [copiedLink, setCopiedLink] = useState(false);
  const [showQr, setShowQr] = useState(false);

  // Link Settings State
  const [passwordEnabled, setPasswordEnabled] = useState(false);
  const [password, setPassword] = useState('');
  const [expiryEnabled, setExpiryEnabled] = useState(false);
  const [expiryDate, setExpiryDate] = useState(() => {
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    return nextWeek.toISOString().split('T')[0];
  });
  const [accessMode, setAccessMode] = useState<'view' | 'edit'>('view');

  // Collaboration Invitation
  const [reviewerEmail, setReviewerEmail] = useState('');
  const [inviteSent, setInviteSent] = useState(false);

  // Simulated Analytics (loaded or set on first render)
  const [analytics, setAnalytics] = useState({
    views: 147,
    uniqueVisitors: 94,
    avgTime: '2m 18s',
    downloads: 38,
    geo: [
      { country: 'United States', flag: '🇺🇸', count: 74, percent: 50 },
      { country: 'United Kingdom', flag: '🇬🇧', count: 32, percent: 22 },
      { country: 'Canada', flag: '🇨🇦', count: 25, percent: 17 },
      { country: 'Singapore', flag: '🇸🇬', count: 16, percent: 11 }
    ],
    timeline: [
      { date: 'Mon', views: 12 },
      { date: 'Tue', views: 19 },
      { date: 'Wed', views: 24 },
      { date: 'Thu', views: 18 },
      { date: 'Fri', views: 35 },
      { date: 'Sat', views: 21 },
      { date: 'Sun', views: 18 }
    ]
  });

  if (!isOpen) return null;

  // Copy URL to clipboard
  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Trigger feedback request simulation
  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerEmail) return;

    // Simulate sending invite and then generating a reviewer suggestion
    setInviteSent(true);
    setTimeout(() => {
      // Choose a random section & suggestion to show off the system
      const mockSuggestions = [
        {
          section: 'summary' as const,
          comment: 'The summary is professional but could showcase more quantifiable results. How about emphasizing direct growth metrics?',
          suggestedText: 'Result-oriented Senior Software Architect with 6+ years of expertise designing modern web platforms. Proven track record of accelerating product load times by 40% and mentoring 8+ developers in cloud engineering workflows.'
        },
        {
          section: 'experience' as const,
          comment: 'Consider starting your experience bullet points with more impactful action verbs like "Spearheaded" or "Architected".',
          suggestedText: 'Spearheaded full-stack implementation of the enterprise synchronization dashboard, resulting in a 25% throughput increase across multiple server environments.'
        },
        {
          section: 'skills' as const,
          comment: 'Great skills listed. I recommend adding "Docker" or "CI/CD" because these are high-demand keywords for the senior roles you are looking at.',
          suggestedText: resumeData.skills.length > 0 ? [...resumeData.skills, 'Docker', 'CI/CD'].join(', ') : 'Docker, CI/CD, React, TypeScript'
        }
      ];

      // Grab a random suggestions element
      const selected = mockSuggestions[Math.floor(Math.random() * mockSuggestions.length)];
      
      const newComment: ReviewerComment = {
        id: `comment-${Math.random().toString(36).substring(2, 6)}`,
        section: selected.section,
        reviewerEmail: reviewerEmail,
        reviewerName: reviewerEmail.split('@')[0],
        comment: selected.comment,
        suggestedText: selected.suggestedText
      };

      onAddComment(newComment);
      setReviewerEmail('');
      setInviteSent(false);
      alert(`Feedback invitation sent! Your reviewer (${newComment.reviewerName}) has joined the session and posted a suggestion on your resume. Close the modal to view the new feedback comment!`);
    }, 1000);
  };

  // Section Toggles
  const toggleSectionVisibility = (sectionKey: string) => {
    const current = [...privacySettings.hiddenSections];
    if (current.includes(sectionKey)) {
      onUpdatePrivacy({
        ...privacySettings,
        hiddenSections: current.filter(s => s !== sectionKey)
      });
    } else {
      onUpdatePrivacy({
        ...privacySettings,
        hiddenSections: [...current, sectionKey]
      });
    }
  };

  // DOCX Generation download helper
  const handleDownloadDocx = () => {
    const text = `
${resumeData.basics.name || 'YOUR NAME'}
${resumeData.basics.email} | ${resumeData.basics.phone}
${resumeData.basics.linkedin} | ${resumeData.basics.github}

PROFESSIONAL SUMMARY
${resumeData.basics.summary}

WORK EXPERIENCE
${resumeData.experience.map(exp => `
- ${exp.role} at ${exp.company} (${exp.duration})
  ${exp.description}
`).join('\n')}

EDUCATION
${resumeData.education.map(edu => `
- ${edu.degree} from ${edu.school} (${edu.year})
  ${edu.description}
`).join('\n')}

SKILLS
${resumeData.skills.join(', ')}
`;
    // Create element to trigger download
    const blob = new Blob([text], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(resumeData.basics.name || 'Resume').replace(/\s+/g, '_')}_Resume.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // TXT Generation helper
  const handleDownloadTxt = () => {
    const text = `
========================================================================
${(resumeData.basics.name || 'YOUR NAME').toUpperCase()}
========================================================================
Contact Information:
Email:    ${resumeData.basics.email || 'N/A'}
Phone:    ${resumeData.basics.phone || 'N/A'}
LinkedIn: ${resumeData.basics.linkedin || 'N/A'}
GitHub:   ${resumeData.basics.github || 'N/A'}

------------------------------------------------------------------------
PROFESSIONAL SUMMARY
------------------------------------------------------------------------
${resumeData.basics.summary || 'No summary provided.'}

------------------------------------------------------------------------
EXPERIENCE
------------------------------------------------------------------------
${resumeData.experience.length > 0 ? resumeData.experience.map(exp => `
* ${exp.role}
  Company:  ${exp.company}
  Duration: ${exp.duration}
  
  Description:
  ${exp.description}
`).join('\n') : 'No work experience listed.'}

------------------------------------------------------------------------
EDUCATION
------------------------------------------------------------------------
${resumeData.education.length > 0 ? resumeData.education.map(edu => `
* ${edu.degree}
  School:   ${edu.school}
  Year:     ${edu.year}
  
  Details:
  ${edu.description || 'N/A'}
`).join('\n') : 'No education listed.'}

------------------------------------------------------------------------
SKILLS
------------------------------------------------------------------------
${resumeData.skills.length > 0 ? resumeData.skills.join(', ') : 'No skills specified.'}

========================================================================
Generated via ResumePro
========================================================================
`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(resumeData.basics.name || 'Resume').replace(/\s+/g, '_')}_Resume.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // JSON helper
  const handleDownloadJson = () => {
    const text = JSON.stringify(resumeData, null, 2);
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(resumeData.basics.name || 'Resume').replace(/\s+/g, '_')}_data.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Social URLs
  const socialShare = {
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
    twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(`Check out my professional resume! Generated on ResumePro.`)}`,
    whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(`Check out my professional resume here: ${shareUrl}`)}`,
    email: `mailto:?subject=${encodeURIComponent(`Professional Resume - ${resumeData.basics.name || 'Applicant'}`)}&body=${encodeURIComponent(`Hi,\n\nI have created my professional resume on ResumePro. You can view my shared profile, achievements, and skills dynamically here:\n${shareUrl}\n\nBest regards,\n${resumeData.basics.name || 'Applicant'}`)}`
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md fade-in">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl flex flex-col md:flex-row h-[85vh] md:h-[70vh] overflow-hidden border border-slate-200">
        
        {/* Left Hand Navigation Drawer */}
        <div className="w-full md:w-60 bg-slate-50 border-b md:border-b-0 md:border-r border-slate-200 p-5 flex flex-col shrink-0">
          <div className="flex items-center gap-2 mb-6">
            <Share2 className="w-5 h-5 text-indigo-600" />
            <h3 className="font-extrabold text-sm text-slate-800 uppercase tracking-wider">Share Settings</h3>
          </div>

          <nav className="flex md:flex-col gap-1 overflow-x-auto md:overflow-x-visible pb-3 md:pb-0 no-scrollbar">
            {[
              { id: 'link', label: 'Share Link', icon: Share2 },
              { id: 'analytics', label: 'Link Analytics', icon: BarChart3 },
              { id: 'collaboration', label: 'Collaboration', icon: Users },
              { id: 'privacy', label: 'Privacy Control', icon: Settings }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id 
                      ? 'bg-white text-indigo-600 shadow-sm border border-slate-200/50' 
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/30'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="hidden md:block mt-auto p-4 bg-indigo-50/50 border border-indigo-100 rounded-2xl">
            <p className="text-[10px] font-bold text-indigo-600 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" /> Secure and Private
            </p>
            <p className="text-[9px] text-slate-400 mt-1 leading-normal">
              You can revoke public link access, toggle sections, and request reviews completely at any time.
            </p>
          </div>
        </div>

        {/* Right Hand Panel: Active Tab View Content */}
        <div className="flex-1 flex flex-col min-w-0 h-full">
          
          {/* Header row */}
          <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/20">
            <div>
              <h2 className="text-md font-extrabold text-slate-900 leading-none">Share Your Resume</h2>
              <p className="text-[10px] text-slate-500 mt-1">Configure parameters, track visits, and invite collaborators.</p>
            </div>
            <button 
              onClick={onClose}
              className="p-1.5 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Core Tab Area Container */}
          <div className="flex-1 overflow-y-auto p-6 min-h-0 space-y-6">
            
            {/* LINK AND SOCIAL SHARING TAB */}
            {activeTab === 'link' && (
              <div className="space-y-6 fade-in">
                
                {/* Generated URL copy panel */}
                <div className="space-y-2">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Shareable Web Link</label>
                  <div className="flex gap-2 p-1.5 bg-slate-50 border border-slate-200 rounded-xl items-center">
                    <Globe className="w-4 h-4 text-slate-400 ml-2 shrink-0" />
                    <span className="text-xs text-slate-600 font-bold font-mono truncate select-all flex-1 px-1">{shareUrl}</span>
                    <button
                      onClick={handleCopyLink}
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-lg transition-colors cursor-pointer shrink-0 flex items-center gap-1 shadow-sm shadow-indigo-500/10"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy Link
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => setShowQr(!showQr)}
                      className={`p-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
                        showQr ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                      }`}
                      title="Show QR Code"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* QR Code view */}
                {showQr && (
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-150 flex flex-col sm:flex-row items-center gap-4 animate-fade-in">
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(shareUrl)}`}
                      alt="QR Code"
                      referrerPolicy="no-referrer"
                      className="w-28 h-28 bg-white p-1 border border-slate-200 rounded-lg shrink-0 shadow-sm"
                    />
                    <div className="text-center sm:text-left space-y-1">
                      <h4 className="text-xs font-bold text-slate-800">Scan for Mobile View</h4>
                      <p className="text-[11px] text-slate-500 max-w-xs leading-relaxed">
                        Present this QR code on a tablet or mobile screen. Employers can instantaneously snap it to browse your responsive web profile.
                      </p>
                    </div>
                  </div>
                )}

                {/* Optional Link settings sub-panel */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-150 space-y-4">
                  <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-indigo-500" /> Link Security Configuration
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* Password */}
                    <div className="space-y-2 bg-white p-3 rounded-xl border border-slate-200/60 shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-slate-700 flex items-center gap-1">
                          <Shield className="w-3.5 h-3.5 text-slate-400" /> Password Protect
                        </span>
                        <input
                          type="checkbox"
                          checked={passwordEnabled}
                          onChange={(e) => setPasswordEnabled(e.target.checked)}
                          className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                        />
                      </div>
                      {passwordEnabled && (
                        <input
                          type="password"
                          placeholder="Enter access passcode..."
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded bg-slate-50"
                        />
                      )}
                    </div>

                    {/* Expiry */}
                    <div className="space-y-2 bg-white p-3 rounded-xl border border-slate-200/60 shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-slate-700 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" /> Set Expiration Date
                        </span>
                        <input
                          type="checkbox"
                          checked={expiryEnabled}
                          onChange={(e) => setExpiryEnabled(e.target.checked)}
                          className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
                        />
                      </div>
                      {expiryEnabled && (
                        <input
                          type="date"
                          value={expiryDate}
                          onChange={(e) => setExpiryDate(e.target.value)}
                          className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded bg-slate-50"
                        />
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/50">
                    <span className="text-[11px] font-bold text-slate-500">Access Permissions:</span>
                    <div className="flex gap-1 bg-white p-0.5 border border-slate-200 rounded-lg">
                      <button
                        onClick={() => setAccessMode('view')}
                        className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                          accessMode === 'view' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        View-Only
                      </button>
                      <button
                        onClick={() => setAccessMode('edit')}
                        className={`px-3 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                          accessMode === 'edit' ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        Allow Comments
                      </button>
                    </div>
                  </div>
                </div>

                {/* Social Sharing */}
                <div className="space-y-2.5">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Social Channels</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <a
                      href={socialShare.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 py-2.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer border border-slate-200"
                    >
                      <Linkedin className="w-3.5 h-3.5 text-[#0077b5]" />
                      LinkedIn
                    </a>
                    <a
                      href={socialShare.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 py-2.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer border border-slate-200"
                    >
                      <Twitter className="w-3.5 h-3.5 text-[#1da1f2]" />
                      Twitter / X
                    </a>
                    <a
                      href={socialShare.email}
                      className="flex items-center justify-center gap-1.5 py-2.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer border border-slate-200"
                    >
                      <Mail className="w-3.5 h-3.5 text-slate-500" />
                      Email Link
                    </a>
                    <a
                      href={socialShare.whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 py-2.5 bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-bold text-xs rounded-xl transition-all cursor-pointer border border-slate-200"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#25d366]" />
                      WhatsApp
                    </a>
                  </div>
                </div>

                {/* Extra export formats */}
                <div className="space-y-2.5">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Export & Download Options</label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <button
                      onClick={() => {
                        onClose();
                        onTriggerPdfExport();
                      }}
                      className="flex flex-col items-center gap-1.5 p-3.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 rounded-2xl transition-colors cursor-pointer text-slate-600"
                    >
                      <Download className="w-4 h-4 text-red-500" />
                      <span className="text-[10px] font-extrabold">PDF Document</span>
                    </button>
                    
                    <button
                      onClick={handleDownloadDocx}
                      className="flex flex-col items-center gap-1.5 p-3.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 rounded-2xl transition-colors cursor-pointer text-slate-600"
                    >
                      <Download className="w-4 h-4 text-blue-500" />
                      <span className="text-[10px] font-extrabold">Word (.docx)</span>
                    </button>

                    <button
                      onClick={handleDownloadTxt}
                      className="flex flex-col items-center gap-1.5 p-3.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 rounded-2xl transition-colors cursor-pointer text-slate-600"
                    >
                      <FileText className="w-4 h-4 text-slate-500" />
                      <span className="text-[10px] font-extrabold">Plain Text (.txt)</span>
                    </button>

                    <button
                      onClick={handleDownloadJson}
                      className="flex flex-col items-center gap-1.5 p-3.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 border border-slate-200 rounded-2xl transition-colors cursor-pointer text-slate-600"
                    >
                      <Settings className="w-4 h-4 text-amber-500" />
                      <span className="text-[10px] font-extrabold">JSON Format</span>
                    </button>
                  </div>
                </div>

              </div>
            )}

            {/* ANALYTICS VIEW TAB */}
            {activeTab === 'analytics' && (
              <div className="space-y-6 fade-in">
                
                {/* Stats row */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-center">
                    <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Total Views</p>
                    <p className="text-xl font-black text-slate-850 mt-1">{analytics.views}</p>
                    <span className="text-[9px] font-bold text-emerald-600">+14% this week</span>
                  </div>
                  
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-center">
                    <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Unique Visitors</p>
                    <p className="text-xl font-black text-slate-850 mt-1">{analytics.uniqueVisitors}</p>
                    <span className="text-[9px] font-bold text-emerald-600">+8% this week</span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-center">
                    <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">Time Spent</p>
                    <p className="text-xl font-black text-slate-850 mt-1">{analytics.avgTime}</p>
                    <span className="text-[9px] font-bold text-indigo-600">Avg. session</span>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-center">
                    <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">PDF Downloads</p>
                    <p className="text-xl font-black text-slate-850 mt-1">{analytics.downloads}</p>
                    <span className="text-[9px] font-bold text-indigo-600">25.8% conversion</span>
                  </div>
                </div>

                {/* Custom SVG Bar Chart */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 text-indigo-500" /> Daily Traffic Breakdown
                  </h4>
                  
                  {/* SVG Bar Layout */}
                  <div className="h-40 flex items-end justify-between gap-2.5 pt-4 px-2">
                    {analytics.timeline.map((item, idx) => {
                      const maxViews = Math.max(...analytics.timeline.map(t => t.views));
                      const heightPercent = (item.views / maxViews) * 100;
                      return (
                        <div key={idx} className="flex-1 flex flex-col items-center gap-1 group">
                          {/* Value tooltip */}
                          <span className="text-[9px] font-bold text-slate-800 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-100 px-1 py-0.5 rounded -translate-y-1">
                            {item.views}
                          </span>
                          
                          {/* Colored bar */}
                          <div 
                            className="w-full bg-gradient-to-t from-indigo-500 to-indigo-600 hover:from-violet-500 hover:to-violet-600 rounded-t transition-all duration-500 shadow-sm"
                            style={{ height: `${heightPercent}%`, minHeight: '8px' }}
                          ></div>
                          
                          <span className="text-[10px] font-bold text-slate-400 mt-1">{item.date}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Geographic Breakdown */}
                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3.5">
                  <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider">Geographic Visitor Demographics</h4>
                  
                  <div className="space-y-3">
                    {analytics.geo.map((g, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-700 flex items-center gap-2">
                            <span className="text-sm select-none">{g.flag}</span>
                            {g.country}
                          </span>
                          <span className="font-extrabold text-slate-600">{g.count} views ({g.percent}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${g.percent}%` }}></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}

            {/* COLLABORATION & COMMENTS TAB */}
            {activeTab === 'collaboration' && (
              <div className="space-y-6 fade-in">
                
                {/* Invitation Form */}
                <div className="p-5 bg-gradient-to-tr from-indigo-50/50 to-violet-50/50 border border-indigo-100 rounded-2xl space-y-4">
                  <div>
                    <h3 className="text-sm font-extrabold text-indigo-950 flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-indigo-600" />
                      Request Section Feedback
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      Invite a colleague, recruiter, or peer reviewer. They will be granted permission to read and place direct comment cards on your resume components.
                    </p>
                  </div>

                  <form onSubmit={handleSendInvite} className="flex gap-2 flex-col sm:flex-row">
                    <input
                      type="email"
                      placeholder="reviewer@company.com"
                      required
                      value={reviewerEmail}
                      onChange={(e) => setReviewerEmail(e.target.value)}
                      className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-4 focus:ring-indigo-500/10 text-slate-800"
                    />
                    <button
                      type="submit"
                      disabled={inviteSent}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-500/10 cursor-pointer shrink-0 disabled:opacity-50"
                    >
                      {inviteSent ? (
                        <>
                          <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                          Inviting...
                        </>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" />
                          Send Review Invitation
                        </>
                      )}
                    </button>
                  </form>
                </div>

                {/* Feedback Dashboard List */}
                <div className="space-y-3">
                  <h4 className="text-xs font-extrabold text-slate-400 uppercase tracking-wider">Active Comments & Suggestions</h4>
                  
                  {comments.length === 0 ? (
                    <div className="p-8 border border-dashed border-slate-200 bg-slate-50/50 rounded-2xl text-center">
                      <p className="text-xs text-slate-400">No active reviewer feedback found. Send an invitation to get started!</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {comments.map(c => (
                        <div key={c.id} className="p-4 bg-white border border-slate-200 rounded-2xl flex items-start gap-3 shadow-sm hover:border-slate-300 transition-colors">
                          <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-700 shrink-0 uppercase select-none">
                            {c.reviewerName[0]}
                          </div>
                          
                          <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-800">{c.reviewerName} <span className="text-[10px] text-slate-400 font-medium">({c.reviewerEmail})</span></span>
                              <span className="text-[9px] font-extrabold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-wider border border-indigo-100/50">{c.section}</span>
                            </div>
                            <p className="text-xs text-slate-600 leading-normal">"{c.comment}"</p>
                            {c.suggestedText && (
                              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-150/80 mt-1">
                                <span className="text-[9px] font-black tracking-wider text-slate-400 uppercase">Suggestion:</span>
                                <p className="text-xs text-slate-800 font-medium mt-0.5">{c.suggestedText}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* PRIVACY CONTROLS TAB */}
            {activeTab === 'privacy' && (
              <div className="space-y-6 fade-in">
                
                {/* General Toggles */}
                <div className="space-y-3.5 bg-slate-50 p-4 border border-slate-200 rounded-2xl">
                  <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider">Overall Privacy Profile</h4>
                  
                  {/* Public Toggle */}
                  <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200/60 shadow-sm">
                    <div>
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        {privacySettings.isPublic ? <Eye className="w-4 h-4 text-emerald-500" /> : <EyeOff className="w-4 h-4 text-amber-500" />}
                        {privacySettings.isPublic ? "Link Access Enabled" : "Access Disabled"}
                      </span>
                      <p className="text-[10px] text-slate-400 mt-0.5">Allow recruiters with the URL to view your resume dashboard.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={privacySettings.isPublic}
                        onChange={(e) => onUpdatePrivacy({ ...privacySettings, isPublic: e.target.checked })}
                        className="sr-only peer" 
                      />
                      <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  {/* Directory Search Toggle */}
                  <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200/60 shadow-sm">
                    <div>
                      <span className="text-xs font-bold text-slate-800">Searchable in Directory</span>
                      <p className="text-[10px] text-slate-400 mt-0.5">Let hiring managers discover your resume inside search fields.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={privacySettings.isSearchable}
                        onChange={(e) => onUpdatePrivacy({ ...privacySettings, isSearchable: e.target.checked })}
                        className="sr-only peer" 
                      />
                      <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  {/* Hide Contact Info */}
                  <div className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200/60 shadow-sm">
                    <div>
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <Lock className="w-4 h-4 text-indigo-500" /> Mask Personal Contact Information
                      </span>
                      <p className="text-[10px] text-slate-400 mt-0.5">Hides phone number, email address, and socials on public link view.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={privacySettings.hideContactInfo}
                        onChange={(e) => onUpdatePrivacy({ ...privacySettings, hideContactInfo: e.target.checked })}
                        className="sr-only peer" 
                      />
                      <div className="w-9 h-5 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                </div>

                {/* Custom Section Visibility */}
                <div className="space-y-3.5 bg-slate-50 p-4 border border-slate-200 rounded-2xl">
                  <h4 className="text-xs font-black text-slate-700 uppercase tracking-wider">Custom Section Visibility</h4>
                  <p className="text-[10px] text-slate-400 -mt-1 leading-normal">
                    Toggle which sections are visible to hiring managers accessing your shared profile. Hidden sections will be omitted from rendering entirely.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {[
                      { key: 'summary', label: 'Summary Statement' },
                      { key: 'experience', label: 'Work Experience' },
                      { key: 'education', label: 'Education Details' },
                      { key: 'skills', label: 'Skills Section' }
                    ].map(section => {
                      const isHidden = privacySettings.hiddenSections.includes(section.key);
                      return (
                        <div 
                          key={section.key} 
                          className="flex items-center justify-between bg-white px-3.5 py-3 rounded-xl border border-slate-200/60 shadow-sm"
                        >
                          <span className="text-xs font-bold text-slate-750">{section.label}</span>
                          <button
                            onClick={() => toggleSectionVisibility(section.key)}
                            className={`px-3 py-1 text-[10px] font-black rounded-lg transition-colors cursor-pointer ${
                              isHidden 
                                ? 'bg-amber-100/50 text-amber-700 border border-amber-200' 
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-150'
                            }`}
                          >
                            {isHidden ? 'Hidden' : 'Visible'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            )}

          </div>

          {/* Modal Footer */}
          <div className="px-6 py-4 border-t border-slate-150 bg-slate-50 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Configuration saved & synced
            </div>
            <button
              onClick={onClose}
              className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-xl shadow-sm cursor-pointer"
            >
              Done Settings
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
