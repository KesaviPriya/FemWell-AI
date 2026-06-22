import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import GlassCard from '../common/GlassCard.jsx';
import SectionHeader from '../common/SectionHeader.jsx';

export const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const handleToggle = (index) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  const faqs = [
    {
      q: 'Is FemWell AI a replacement for a medical diagnosis?',
      a: 'No. FemWell AI is strictly a preventive screening and educational tool. Every output page displays a medical disclaimer, and the system recommends consulting a licensed healthcare provider for any diagnostic or treatment decisions.'
    },
    {
      q: 'How does the AI risk assessment work?',
      a: 'Each screener aggregates your symptoms using clinical weight matrices. A local engine calculates baseline scores, while GPT-4o or Gemini (when cloud keys are active) generates personalized explanations and factor metrics. If cloud endpoints are unavailable, the system transparently falls back to local clinical templates.'
    },
    {
      q: 'How is my personal health data protected?',
      a: 'We implement industry-standard encryption, secure cookie-based session handling, and hash passwords using bcrypt. Our platform follows HIPAA-inspired design guidelines, isolating role permissions and encrypting medical data in transit and at rest.'
    },
    {
      q: 'Can I share my reports directly with my doctor?',
      a: 'Yes. The platform provides a "Health Passport" module that aggregates your assessments, symptom timelines, and parsed lab work. This compile-on-demand utility outputs a professional, clean A4 PDF dossier ready to present at clinical consultations.'
    },
    {
      q: 'What is the difference between PCOS and PCOD?',
      a: 'PCOD (Polycystic Ovarian Disease) is a common, primarily lifestyle-driven condition where ovaries release immature eggs, which can be managed with diet and activity. PCOS (Polycystic Ovary Syndrome) is a chronic endocrine and metabolic disorder involving cysts, elevated male hormones (androgens), insulin resistance, and cycle irregularities.'
    },
    {
      q: 'How does the blood report parsing work?',
      a: 'Our smart ingestion pipeline reads PDF or image uploads of lab reports. It runs Tesseract OCR to extract key hormone levels (like TSH, thyroid hormones, testosterone) and maps them against reference ranges, highlighting normal, low, high, and critical levels.'
    },
    {
      q: 'Who should use this platform?',
      a: 'FemWell AI is designed for women looking to take a proactive approach to their health. Whether you are tracking cycle regularity, screening for metabolic conditions, managing stress indices, or organizing medical files, the platform serves as a secure, consolidated health diary.'
    },
    {
      q: 'Is there a cost to use the platform?',
      a: 'The preventive screening modules, cycle logs, water tracker, and PDF passport export are fully functional and free of charge, supporting our capstone project mission of extending preventative care accessibility.'
    }
  ];

  return (
    <section className="bg-gradient-to-b from-[#FFF8FB] via-white to-background dark:from-surfaceDark-secondary dark:via-surfaceDark-primary dark:to-surfaceDark-primary py-20 overflow-hidden select-none">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Section Header */}
        <SectionHeader
          eyebrow="Educational FAQs"
          title="Questions We {Get Asked}"
          subtitle="Clarify questions regarding database security, screening criteria, and doctor integrations."
          className="mb-16"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Custom SVG illustration (5 cols) */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-80 h-80 text-primary opacity-90 dark:opacity-80">
              <svg className="w-full h-full" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
                {/* Background circle blobs */}
                <circle cx="100" cy="100" r="80" fill="currentColor" fillOpacity="0.03" />
                <circle cx="150" cy="150" r="40" fill="currentColor" fillOpacity="0.05" />
                
                {/* SVG Illustration: Woman Reading */}
                <path d="M70,140 C70,110 85,95 105,95 C115,95 125,100 130,115 C135,130 130,145 130,155 L70,155 Z" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="2.5" />
                <circle cx="105" cy="70" r="16" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="2.5" />
                
                {/* Book shape */}
                <path d="M 90,120 L 115,115 L 140,122 L 142,137 L 115,130 L 88,135 Z" fill="white" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                <path d="M 115,115 V 130" stroke="currentColor" strokeWidth="1.5" />

                {/* Floating question mark shapes */}
                <path d="M 50,75 C 48,65 58,60 62,68 C 60,73 55,75 55,78" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <circle cx="55" cy="83" r="1.5" fill="currentColor" />

                <path d="M 155,75 C 153,65 163,60 167,68 C 165,73 160,75 160,78" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <circle cx="160" cy="83" r="1.5" fill="currentColor" />
              </svg>
            </div>
          </div>

          {/* Right Column: FAQ Accordion (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-4 text-left">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              return (
                <div
                  key={index}
                  className="border border-primary/10 rounded-[20px] overflow-hidden bg-white/40 dark:bg-surfaceDark-secondary/40 backdrop-blur-md transition-all duration-300"
                >
                  <button
                    onClick={() => handleToggle(index)}
                    className="w-full flex justify-between items-center p-4 text-xs font-bold text-gray-800 dark:text-white focus:outline-none text-left"
                  >
                    <span className="flex items-center gap-3">
                      <HelpCircle className="w-4.5 h-4.5 text-primary shrink-0" />
                      <span className="font-display font-medium text-xs md:text-sm text-text dark:text-white leading-snug">
                        {faq.q}
                      </span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="border-t border-primary/5"
                      >
                        <p className="p-4 text-xs text-text-muted dark:text-gray-400 leading-relaxed font-medium">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

        </div>
      </div>
    </section>
  );
};

export default FAQ;
