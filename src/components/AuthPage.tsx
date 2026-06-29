import React, { useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import LoginForm from './Auth/LoginForm';
import SignupForm from './Auth/SignupForm';

interface AuthPageProps {
  onAuthSuccess: (token: string, email: string) => void;
  onContinueAsGuest: () => void;
}

export default function AuthPage({ onAuthSuccess, onContinueAsGuest }: AuthPageProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-[#f8f9ff]">
      {/* Decorative Aurora background elements */}
      <div className="absolute top-[10%] left-[5%] w-96 h-96 bg-indigo-200/25 rounded-full blur-[100px] -z-10 animate-pulse"></div>
      <div className="absolute bottom-[15%] right-[10%] w-[30rem] h-[30rem] bg-purple-200/25 rounded-full blur-[120px] -z-10"></div>
      <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[40rem] h-[40rem] bg-blue-100/15 rounded-full blur-[150px] -z-10"></div>

      <div className="w-full max-w-[420px] p-8 rounded-3xl bg-white border border-slate-100 shadow-2xl relative z-10 transition-all duration-300">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-2xl text-white shadow-lg shadow-indigo-500/10 mb-3 animate-bounce">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 font-sans">
            ResumePro
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Build, audit, and sync interactive resumes on the cloud
          </p>
        </div>

        {/* Form Content */}
        <div className="bg-slate-50/50 p-1.5 rounded-2xl flex gap-1.5 mb-6 border border-slate-100">
          <button
            onClick={() => setActiveTab('login')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'login'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/30'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Login
          </button>
          <button
            onClick={() => setActiveTab('signup')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'signup'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/30'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Dynamic Inner Form */}
        <div>
          {activeTab === 'login' ? (
            <LoginForm
              onToggleTab={() => setActiveTab('signup')}
              onClose={onContinueAsGuest}
            />
          ) : (
            <SignupForm
              onToggleTab={() => setActiveTab('login')}
              onClose={onContinueAsGuest}
            />
          )}
        </div>
      </div>
    </div>
  );
}
