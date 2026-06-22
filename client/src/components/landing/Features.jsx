import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles, Calendar, MessageSquare, Apple, Flame, FileText } from 'lucide-react';
import GlassCard from '../common/GlassCard.jsx';
import SectionHeader from '../common/SectionHeader.jsx';
import RiskMeter from '../common/RiskMeter.jsx';

export const Features = () => {
  const navigate = useNavigate();

  return (
    <section id="features" className="bg-[#FFF8FB]/30 dark:bg-transparent py-20 select-none">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Section Header */}
        <SectionHeader
          eyebrow="All-In-One Solution"
          title="Everything You Need, {In One Platform}"
          subtitle="Consolidated preventative hub designed to screen, track, educate, and share clinical indices with medical specialists seamlessly."
          className="mb-16"
        />

        {/* Bento Grid (6 cards) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          
          {/* Card 1: AI Risk Assessment (spans 2 cols on md+) */}
          <GlassCard
            className="md:col-span-2 border-t-4 border-t-primary border-x-primary/10 border-b-primary/10 shadow-glass flex flex-col md:flex-row gap-6 items-center p-8 hover:shadow-glow-primary"
            hoverable={true}
            onClick={() => navigate('/assessment')}
          >
            <div className="flex-1 flex flex-col items-start">
              <div className="p-2 bg-primary/10 text-primary rounded-xl mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-text dark:text-white font-display mb-2">
                Multi-Disease Risk Screenings
              </h3>
              <p className="text-xs text-text-muted dark:text-gray-400 leading-relaxed font-medium mb-4 max-w-sm">
                Screen risk metrics for PCOS, thyroid dysfunctions, fibroids, and ovarian anomalies. Utilizes local weighted engines and LLM explanations to highlight critical symptoms.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-primary dark:text-primary-light uppercase tracking-wider">
                Start Screening <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
            
            {/* Visual: Mini Semicircle Gauge */}
            <div className="shrink-0 w-full md:w-56 flex items-center justify-center border border-primary/10 rounded-2xl bg-white/40 dark:bg-surfaceDark-tertiary p-2">
              <RiskMeter score={84} animated={true} />
            </div>
          </GlassCard>

          {/* Card 2: Cycle Tracking (1 col) */}
          <GlassCard
            className="border-t-4 border-t-secondary border-x-secondary/10 border-b-secondary/10 shadow-glass flex flex-col p-8 hover:shadow-glow-secondary"
            hoverable={true}
            onClick={() => navigate('/menstrual')}
          >
            <div className="p-2 bg-secondary/10 text-secondary rounded-xl mb-4 w-fit">
              <Calendar className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-text dark:text-white font-display mb-2">
              Cycle Tracker
            </h3>
            <p className="text-xs text-text-muted dark:text-gray-400 leading-relaxed font-medium mb-6">
              Log menstrual details and track rolling statistics. Custom predictions outline period dates and identify irregularities dynamically.
            </p>
            
            {/* Visual: Mini Calendar grid mock */}
            <div className="mt-auto grid grid-cols-7 gap-1.5 w-full bg-white/40 dark:bg-surfaceDark-tertiary p-3 rounded-2xl border border-secondary/10">
              {Array.from({ length: 14 }).map((_, idx) => {
                const isPeriod = idx >= 3 && idx <= 6;
                const isFertile = idx >= 9 && idx <= 11;
                let bgClass = 'bg-gray-100 dark:bg-surfaceDark-secondary';
                if (isPeriod) bgClass = 'bg-primary text-white';
                if (isFertile) bgClass = 'bg-accent/40 dark:bg-accent/20';

                return (
                  <div key={idx} className={`aspect-square rounded-lg flex items-center justify-center text-[8px] font-bold ${bgClass}`}>
                    {idx + 1}
                  </div>
                );
              })}
            </div>
          </GlassCard>

          {/* Card 3: AI Chatbot (1 col) */}
          <GlassCard
            className="border-t-4 border-t-primary border-x-primary/10 border-b-primary/10 shadow-glass flex flex-col p-8 hover:shadow-glow-primary"
            hoverable={true}
            onClick={() => navigate('/chatbot')}
          >
            <div className="p-2 bg-primary/10 text-primary rounded-xl mb-4 w-fit">
              <MessageSquare className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-text dark:text-white font-display mb-2">
              Gemini AI Chatbot
            </h3>
            <p className="text-xs text-text-muted dark:text-gray-400 leading-relaxed font-medium mb-6">
              Connect with our clinical assistant to clarify symptoms, retrieve wellness tips, and discuss health parameters instantly.
            </p>
            
            {/* Visual: Chat Bubble Preview */}
            <div className="mt-auto flex flex-col gap-2 bg-white/40 dark:bg-surfaceDark-tertiary p-3 rounded-2xl border border-primary/10 text-[9px] font-medium leading-relaxed">
              <div className="bg-primary/10 text-primary rounded-2xl rounded-tr-none px-3 py-1.5 self-end max-w-[85%]">
                PCOS lifestyle tips?
              </div>
              <div className="bg-white dark:bg-surfaceDark-secondary rounded-2xl rounded-tl-none px-3 py-1.5 border border-primary/5 self-start max-w-[85%] text-text-muted dark:text-gray-300">
                Focus on low-GI foods and regular strength training...
              </div>
            </div>
          </GlassCard>

          {/* Card 4: Nutrition (1 col) */}
          <GlassCard
            className="border-t-4 border-t-accent border-x-accent/10 border-b-accent/10 shadow-glass flex flex-col p-8 hover:shadow-glow-primary"
            hoverable={true}
            onClick={() => navigate('/nutrition')}
          >
            <div className="p-2 bg-accent/10 text-accent-dark rounded-xl mb-4 w-fit">
              <Apple className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-text dark:text-white font-display mb-2">
              Nutrition Plans
            </h3>
            <p className="text-xs text-text-muted dark:text-gray-400 leading-relaxed font-medium mb-6">
              Generate meal recommendations tailored to your hormonal profile. Instantly swaps meals via Gemini.
            </p>
            
            {/* Visual: Macro chart wheel preview */}
            <div className="mt-auto flex items-center justify-center p-2 bg-white/40 dark:bg-surfaceDark-tertiary rounded-2xl border border-accent/10">
              <svg className="w-20 h-20" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.91" fill="none" stroke="#F1EFF5" className="dark:stroke-surfaceDark-secondary" strokeWidth="3" />
                <circle cx="18" cy="18" r="15.91" fill="none" stroke="#FF6B9A" strokeWidth="3" strokeDasharray="40 60" strokeDashoffset="25" />
                <circle cx="18" cy="18" r="15.91" fill="none" stroke="#9B87F5" strokeWidth="3" strokeDasharray="30 70" strokeDashoffset="85" />
                <circle cx="18" cy="18" r="15.91" fill="none" stroke="#7ED6A7" strokeWidth="3" strokeDasharray="30 70" strokeDashoffset="115" />
                <text x="18" y="20.5" className="font-mono font-bold text-[6px] fill-text dark:fill-white text-anchor-middle" textAnchor="middle">Macros</text>
              </svg>
            </div>
          </GlassCard>

          {/* Card 5: Fitness (1 col) */}
          <GlassCard
            className="border-t-4 border-t-secondary border-x-secondary/10 border-b-secondary/10 shadow-glass flex flex-col p-8 hover:shadow-glow-secondary"
            hoverable={true}
            onClick={() => navigate('/fitness')}
          >
            <div className="p-2 bg-secondary/10 text-secondary rounded-xl mb-4 w-fit">
              <Flame className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-text dark:text-white font-display mb-2">
              Fitness Programs
            </h3>
            <p className="text-xs text-text-muted dark:text-gray-400 leading-relaxed font-medium mb-6">
              Access yoga routines and schedule workouts designed for cortisol reduction and hormone support.
            </p>
            
            {/* Visual: Ring track mockup */}
            <div className="mt-auto flex justify-center bg-white/40 dark:bg-surfaceDark-tertiary p-3 rounded-2xl border border-secondary/10">
              <svg className="w-20 h-20" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.91" fill="none" stroke="#9B87F5" strokeWidth="2.5" strokeDasharray="75 25" strokeLinecap="round" strokeOpacity="0.15" />
                <circle cx="18" cy="18" r="15.91" fill="none" stroke="#9B87F5" strokeWidth="2.5" strokeDasharray="75 25" strokeLinecap="round" />
                <circle cx="18" cy="18" r="12" fill="none" stroke="#7ED6A7" strokeWidth="2.5" strokeDasharray="50 50" strokeLinecap="round" strokeOpacity="0.15" />
                <circle cx="18" cy="18" r="12" fill="none" stroke="#7ED6A7" strokeWidth="2.5" strokeDasharray="50 50" strokeLinecap="round" />
              </svg>
            </div>
          </GlassCard>

          {/* Card 6: PDF Reports (spans 2 cols on md+) */}
          <GlassCard
            className="md:col-span-2 border-t-4 border-t-accent border-x-accent/10 border-b-accent/10 shadow-glass flex flex-col md:flex-row gap-6 items-center p-8 hover:shadow-glow-primary"
            hoverable={true}
            onClick={() => navigate('/passport')}
          >
            <div className="flex-1 flex flex-col items-start">
              <div className="p-2 bg-accent/10 text-accent-dark rounded-xl mb-4">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-text dark:text-white font-display mb-2">
                Digital Health Passports
              </h3>
              <p className="text-xs text-text-muted dark:text-gray-400 leading-relaxed font-medium mb-4 max-w-sm">
                Compile assessments, symptom logs, and parsed biomarkers into a secure, portable, clinician-ready A4 PDF report in one tap. Perfect for sharing with your doctor.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-accent-dark dark:text-accent-light uppercase tracking-wider">
                Generate Passport <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
            
            {/* Visual: PDF Mockup */}
            <div className="shrink-0 w-full md:w-56 flex flex-col gap-2 bg-white/40 dark:bg-surfaceDark-tertiary p-4 rounded-2xl border border-accent/10 text-[8px] font-bold text-text dark:text-gray-200">
              <div className="flex justify-between items-center border-b border-accent/20 pb-2">
                <span>FEMWELL PASSPORT</span>
                <span className="text-[7px] text-gray-400">PDF</span>
              </div>
              <div className="flex justify-between mt-1 text-gray-400 font-medium">
                <span>Patient: Demo User</span>
                <span>ID: #5031</span>
              </div>
              <div className="h-1.5 w-full bg-accent/20 rounded-full mt-2" />
              <div className="h-1.5 w-2/3 bg-accent/20 rounded-full" />
              <div className="h-1.5 w-1/2 bg-accent/20 rounded-full" />
            </div>
          </GlassCard>

        </div>
      </div>
    </section>
  );
};

export default Features;
