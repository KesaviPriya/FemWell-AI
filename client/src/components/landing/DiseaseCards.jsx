import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import GlassCard from '../common/GlassCard.jsx';
import SectionHeader from '../common/SectionHeader.jsx';

export const DiseaseCards = () => {
  const navigate = useNavigate();

  const cards = [
    {
      id: 'pcos',
      name: 'PCOS',
      fullName: 'Polycystic Ovary Syndrome',
      badge: '1 in 10 Women',
      desc: 'Affects 1 in 10 women worldwide. Characterized by small cyst-like fluid sacs on the ovaries, irregular periods, and elevated androgen levels.',
      gradient: 'from-[#FF6B9A]/20 via-[#FF8FB3]/10 to-transparent',
      borderColor: 'group-hover:border-primary/50',
      badgeStyle: 'bg-primary/10 text-primary',
      icon: (
        <svg className="w-full h-full text-primary" viewBox="0 0 100 100" fill="none">
          <circle cx="50" cy="50" r="24" stroke="currentColor" strokeWidth="2.5" strokeDasharray="6 3" />
          <circle cx="30" cy="38" r="6" fill="currentColor" opacity="0.8" />
          <circle cx="70" cy="62" r="7" fill="currentColor" opacity="0.6" />
          <circle cx="35" cy="65" r="5" fill="currentColor" opacity="0.8" />
          <circle cx="68" cy="36" r="6" fill="currentColor" opacity="0.7" />
          <path d="M 15 50 C 25 45, 35 55, 50 50 C 65 45, 75 55, 85 50" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
        </svg>
      )
    },
    {
      id: 'pcod',
      name: 'PCOD',
      fullName: 'Polycystic Ovarian Disease',
      badge: 'Common / Mild',
      desc: 'Often mistaken for PCOS but distinct. Primarily a lifestyle-driven condition where ovaries release immature eggs, causing minor cycle delays.',
      gradient: 'from-[#9B87F5]/20 via-[#7C6FE0]/10 to-transparent',
      borderColor: 'group-hover:border-secondary/50',
      badgeStyle: 'bg-secondary/10 text-secondary',
      icon: (
        <svg className="w-full h-full text-secondary" viewBox="0 0 100 100" fill="none">
          <path d="M 50 15 C 30 15, 20 35, 20 55 C 20 75, 30 85, 50 85 C 70 85, 80 75, 80 55 C 80 35, 70 15, 50 15 Z" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="14" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 3" />
          <path d="M 50 25 V 75 M 25 50 H 75" stroke="currentColor" strokeWidth="1" opacity="0.3" />
        </svg>
      )
    },
    {
      id: 'thyroid',
      name: 'Thyroid',
      fullName: 'Thyroid Dysfunctions',
      badge: 'Metabolic Key',
      desc: 'The silent disruptor of metabolism. Affects hormone output (TSH/T3/T4), triggering chronic fatigue, cold intolerance, or sudden weight shifts.',
      gradient: 'from-[#7ED6A7]/20 via-[#5BC88A]/10 to-transparent',
      borderColor: 'group-hover:border-accent/50',
      badgeStyle: 'bg-accent/10 text-accent-dark',
      icon: (
        <svg className="w-full h-full text-accent-dark" viewBox="0 0 100 100" fill="none">
          {/* Butterfly thyroid shape */}
          <path d="M 30 30 C 22 35, 18 55, 30 70 C 38 80, 48 75, 50 65 C 52 75, 62 80, 70 70 C 82 55, 78 35, 70 30 C 62 25, 55 35, 50 42 C 45 35, 38 25, 30 30 Z" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="2.5" />
          <path d="M 50 20 V 80" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.4" />
        </svg>
      )
    },
    {
      id: 'fibroids',
      name: 'Fibroids',
      fullName: 'Uterine Fibroids',
      badge: '70% Prevalence',
      desc: 'Up to 70% of women develop fibroids by age 50. Benign muscular tumors in the uterine wall causing heavy periods, cramping, and pelvic pressure.',
      gradient: 'from-[#FF6B9A]/20 via-[#9B87F5]/10 to-transparent',
      borderColor: 'group-hover:border-primary/50',
      badgeStyle: 'bg-primary/10 text-primary',
      icon: (
        <svg className="w-full h-full text-primary" viewBox="0 0 100 100" fill="none">
          <path d="M 50 20 C 35 20, 25 35, 25 60 C 25 78, 38 82, 50 82 C 62 82, 75 78, 75 60 C 75 35, 65 20, 50 20 Z" stroke="currentColor" strokeWidth="2.5" />
          <circle cx="45" cy="50" r="10" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.1" />
          <circle cx="58" cy="62" r="6" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.1" />
        </svg>
      )
    },
    {
      id: 'endometrial',
      name: 'Endometrial',
      fullName: 'Endometrial Cancer Risk',
      badge: 'Menopause Critical',
      desc: 'Most common reproductive tract malignancy. Highly curable if detected early. Primary clinical warning sign is abnormal postmenopausal bleeding.',
      gradient: 'from-[#9B87F5]/20 via-[#FF6B9A]/10 to-transparent',
      borderColor: 'group-hover:border-secondary/50',
      badgeStyle: 'bg-secondary/10 text-secondary',
      icon: (
        <svg className="w-full h-full text-secondary" viewBox="0 0 100 100" fill="none">
          <circle cx="50" cy="50" r="30" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" />
          <circle cx="50" cy="50" r="15" stroke="currentColor" strokeWidth="2.5" />
          <path d="M 38 38 L 43 43 M 62 62 L 57 57 M 62 38 L 57 43 M 38 62 L 43 57" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    }
  ];

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 35 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.4, 0, 0.2, 1] }
    }
  };

  return (
    <section id="conditions" className="bg-[#FFF8FB]/30 dark:bg-transparent py-20 select-none">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Section Header */}
        <SectionHeader
          eyebrow="Clinical Conditions"
          title="Conditions We Help You {Detect Early}"
          subtitle="Screen reproductive and endocrine conditions instantly using weighted questionnaire metrics and local explainable AI algorithms."
          className="mb-16"
        />

        {/* Disease cards slider / grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="flex overflow-x-auto pb-8 lg:pb-0 lg:overflow-x-visible lg:grid lg:grid-cols-3 gap-6 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-800 -mx-6 px-6 lg:mx-0 lg:px-0"
        >
          {cards.map((card, idx) => {
            const isLastTwo = idx >= 3;
            // Center the last two cards on desktop
            const gridColumnClass = isLastTwo 
              ? 'lg:col-span-1 lg:first-of-type:col-start-1 lg:first-of-type:translate-x-1/2 lg:last-of-type:translate-x-1/2' 
              : '';

            return (
              <motion.div
                key={card.id}
                variants={itemVariants}
                className={`min-w-[280px] sm:min-w-[320px] lg:min-w-0 flex-1 group ${gridColumnClass}`}
              >
                <GlassCard
                  className="p-0 overflow-hidden relative flex flex-col h-full border border-primary/10 group-hover:border-primary/30 transition-all duration-300 shadow-glass"
                  hoverable={true}
                  onClick={() => navigate('/assessment')}
                >
                  {/* Top Illustration Box */}
                  <div className={`h-40 w-full relative shrink-0 flex items-center justify-center bg-gradient-to-b ${card.gradient}`}>
                    <div className="w-20 h-20 relative transition-transform duration-500 group-hover:scale-110">
                      {card.icon}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-6 flex flex-col flex-1 items-start text-left">
                    <div className="flex justify-between items-center w-full mb-3">
                      <h3 className="text-base font-bold text-text dark:text-white font-display">
                        {card.name}
                      </h3>
                      <span className={`text-[9px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider ${card.badgeStyle}`}>
                        {card.badge}
                      </span>
                    </div>

                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-3 block">
                      {card.fullName}
                    </span>

                    <p className="text-xs text-text-muted dark:text-gray-400 leading-relaxed font-medium line-clamp-3 mb-6">
                      {card.desc}
                    </p>

                    <button className="inline-flex items-center gap-1.5 text-xs font-bold text-primary dark:text-primary-light uppercase tracking-wider group-hover:text-primary-dark transition mt-auto">
                      Learn & Assess
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

export default DiseaseCards;
