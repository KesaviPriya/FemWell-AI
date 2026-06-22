import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { ShieldCheck, Award, Sparkles, ArrowLeft } from 'lucide-react';
import Disclaimer from '../common/Disclaimer.jsx';

export const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-background dark:bg-surface-darkPrimary flex transition-colors duration-300">
      
      {/* LEFT PANEL: Branding & Visuals (Hidden on mobile/tablet, visible on lg screens) */}
      <div className="hidden lg:flex lg:w-[45%] xl:w-[50%] relative overflow-hidden flex-col justify-between p-12 text-white">
        
        {/* Background image & gradient overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=1000&q=80&fit=crop" 
            alt="South Asian female doctor" 
            className="w-full h-full object-cover object-center scale-105 animate-pulse-slow"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-primary-900/90 via-secondary-900/80 to-primary-600/40 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60" />
        </div>

        {/* Logo and Home button */}
        <div className="relative z-10 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-2xl font-display font-extrabold tracking-tight">
            <span className="text-white drop-shadow-md">FemWell <span className="text-primary-300 font-sans font-bold">AI</span></span>
          </Link>
          <Link 
            to="/" 
            className="flex items-center gap-1.5 text-xs font-semibold bg-white/10 hover:bg-white/25 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20 transition-all duration-200"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>
        </div>

        {/* Welcoming copy */}
        <div className="relative z-10 my-auto max-w-md">
          <span className="text-[10px] font-bold uppercase tracking-widest bg-primary-500/35 border border-primary-400/25 px-2.5 py-1 rounded-full backdrop-blur-sm">
            Preventive Screening Hub
          </span>
          <h1 className="text-4xl font-display font-bold mt-4 leading-tight drop-shadow-sm">
            Empowering women through clinically grounded intelligence.
          </h1>
          <p className="text-sm text-gray-200 mt-3 font-sans font-medium">
            Analyze symptoms, compile personalized wellness strategies, and track hormonal trends with full data privacy compliance.
          </p>
        </div>

        {/* Trust Badges */}
        <div className="relative z-10 flex flex-col gap-3.5">
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary-200">
            Secure Digital Health Standards
          </span>
          <div className="grid grid-cols-1 gap-2.5">
            <div className="flex items-center gap-3 bg-white/5 border border-white/10 p-3 rounded-2xl backdrop-blur-md shadow-glass">
              <div className="p-2 bg-primary-400/20 text-primary-300 rounded-xl">
                <ShieldCheck className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className="text-xs font-bold font-sans">HIPAA Compliant Security</h4>
                <p className="text-[10px] text-gray-300">All assessments are encrypted end-to-end</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-white/5 border border-white/10 p-3 rounded-2xl backdrop-blur-md shadow-glass">
              <div className="p-2 bg-secondary-400/20 text-secondary-300 rounded-xl">
                <Award className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className="text-xs font-bold font-sans">Clinically Grounded Calculations</h4>
                <p className="text-[10px] text-gray-300">Grounded in Rotterdam & ATA diagnostic consensus</p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-white/5 border border-white/10 p-3 rounded-2xl backdrop-blur-md shadow-glass">
              <div className="p-2 bg-accent-400/20 text-accent-300 rounded-xl">
                <Sparkles className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className="text-xs font-bold font-sans">AI-Generated Health Insights</h4>
                <p className="text-[10px] text-gray-300">Intelligent summaries validated by health specialists</p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* RIGHT PANEL: Authentication Form (Full screen on mobile, 55% or 50% on desktop) */}
      <div className="w-full lg:w-[55%] xl:w-[50%] flex flex-col justify-between p-6 md:p-12 lg:p-16 overflow-y-auto">
        
        {/* Mobile-only branding header */}
        <div className="flex items-center justify-between lg:hidden mb-10">
          <Link to="/" className="text-xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
            FemWell AI
          </Link>
          <Link to="/" className="text-xs font-bold text-gray-500 flex items-center gap-1">
            <ArrowLeft className="w-3 h-3" /> Home
          </Link>
        </div>

        {/* Center aligned wrapper for the actual routes/forms */}
        <div className="my-auto py-8 w-full max-w-md mx-auto">
          <div className="bg-white/40 dark:bg-surface-darkSecondary/40 backdrop-blur-xl border border-gray-100 dark:border-surface-darkTertiary shadow-xl rounded-3xl p-6 md:p-8">
            <Outlet />
          </div>
        </div>

        {/* Medical disclaimer at bottom */}
        <div className="w-full max-w-md mx-auto pt-8 border-t border-gray-100 dark:border-surface-darkTertiary/50">
          <Disclaimer />
          <p className="text-[9px] text-gray-400 text-center mt-3">
            &copy; {new Date().getFullYear()} FemWell AI. Secure capstone platform. All rights reserved.
          </p>
        </div>

      </div>

    </div>
  );
};

export default AuthLayout;
