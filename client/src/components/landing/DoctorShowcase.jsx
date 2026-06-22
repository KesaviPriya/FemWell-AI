import React from 'react';
import { motion } from 'framer-motion';
import { Check, Quote } from 'lucide-react';
import GlassCard from '../common/GlassCard.jsx';
import SectionHeader from '../common/SectionHeader.jsx';

// Doctor Images
import mainDoctor from '../../assets/images/doctors/main_doctor.jpg';
import drSruthi from '../../assets/images/doctors/dr_sruthi.png';
import drKarthika from '../../assets/images/doctors/dr_karthika.png';
import drRohini from '../../assets/images/doctors/dr_rohini.png';

export const DoctorShowcase = () => {
  const specialties = [
    'Gynecology',
    'Endocrinology',
    'Reproductive Medicine',
    'Oncology'
  ];

  const stats = [
    { title: 'Evidence-Based', desc: 'Algorithms derived from clinical parameters.' },
    { title: 'Research Backed', desc: 'Models grounded in Rotterdam & ATA guidelines.' },
    { title: 'Clinician Reviewed', desc: 'Consultation notes verified by certified specialists.' }
  ];

  const doctors = [
    {
      name: 'Dr. Sruthi Palakollu',
      specialty: 'Gynecologist & Obstetrician',
      img: drSruthi,
      quote: 'Early preventive screening for conditions like PCOS and fibroids is critical to long-term endocrine and reproductive health.'
    },
    {
      name: 'Dr. Karthika Reddy',
      specialty: 'Clinical Endocrinologist',
      img: drKarthika,
      quote: 'Thyroid fluctuations should never be treated in isolation. Visualizing symptom severity alongside lab work yields better insight.'
    },
    {
      name: 'Dr. Rohini Kasthuri',
      specialty: 'Reproductive Medicine Specialist',
      img: drRohini,
      quote: 'FemWell AI provides a secure, objective clinical scoring tool that bridges the gap between symptom tracking and medical reviews.'
    }
  ];

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.4, 0, 0.2, 1] }
    }
  };

  return (
    <section id="doctors" className="bg-gradient-to-b from-[#FFF8FB] via-white to-background dark:from-surfaceDark-secondary dark:via-surfaceDark-primary dark:to-surfaceDark-primary py-20 overflow-hidden select-none">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Section Header */}
        <SectionHeader
          eyebrow="Specialist Network"
          title="Clinically Informed by {Women's Health} Specialists"
          subtitle="Our preventive screenings and AI recommendations align with standard diagnostic criteria created by leading gynecological councils."
          className="mb-16"
        />

        {/* First Row: Split Layout - Image & Badges */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-20">
          
          {/* Left Column: Female Doctor Portrait with Glass Overlay (5 cols) */}
          <div className="lg:col-span-5 relative flex items-center justify-center px-4 sm:px-0">
            <div className="relative w-full max-w-sm md:max-w-md aspect-[4/5] rounded-[32px] overflow-hidden border border-primary/15 shadow-glass bg-white dark:bg-surfaceDark-secondary">
              <img
                src={mainDoctor}
                alt="Female Specialist Doctor"
                className="w-full h-full object-cover object-top transform transition-transform duration-700 hover:scale-105"
              />
            </div>
            
            {/* Glass Overlay Widget */}
            <div className="absolute -bottom-6 right-8 sm:-right-4 lg:-right-8 w-[calc(100%-64px)] sm:w-72">
              <GlassCard className="p-4 border-primary/25 shadow-glass-hover bg-white/80 dark:bg-surfaceDark-secondary/85" hoverable={false}>
                <span className="text-[10px] font-bold text-primary dark:text-primary-light uppercase tracking-wider block">Female Specialist Doctor</span>
                <p className="text-[11px] text-text dark:text-gray-200 mt-1 font-medium leading-relaxed">
                  Our AI system is developed and reviewed by women's health specialists to ensure accuracy, empathy, and trust.
                </p>
              </GlassCard>
            </div>
          </div>

          {/* Right Column: Badges & Bullet Stats (7 cols) */}
          <div className="lg:col-span-7 flex flex-col items-start text-left lg:pl-12">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none mb-4">
              Fields of Expertise
            </span>

            {/* Badges pills */}
            <div className="flex flex-wrap gap-2 mb-10">
              {specialties.map((spec) => (
                <span
                  key={spec}
                  className="px-4 py-2 bg-gradient-hero bg-clip-text text-transparent border border-primary/20 rounded-full text-xs font-bold uppercase tracking-wider"
                >
                  {spec}
                </span>
              ))}
            </div>

            {/* Stats Cards */}
            <div className="flex flex-col gap-4 w-full">
              {stats.map((stat, idx) => (
                <GlassCard
                  key={idx}
                  className="flex gap-4 items-start p-4 border-primary/10 shadow-glass"
                  hoverable={true}
                >
                  <div className="p-1.5 bg-accent/20 text-accent-dark rounded-lg shrink-0 mt-0.5">
                    <Check className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-text dark:text-white uppercase tracking-wider">
                      {stat.title}
                    </h4>
                    <p className="text-[11px] text-text-muted dark:text-gray-400 mt-1 font-medium">
                      {stat.desc}
                    </p>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        </div>

        {/* Second Row: Doctor Profile Cards Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8"
        >
          {doctors.map((doc, index) => (
            <motion.div key={index} variants={itemVariants} className="h-full">
              <GlassCard
                className="flex flex-col sm:flex-row items-center sm:items-start gap-5 p-5 border-secondary/15 hover:border-secondary/35 shadow-glass h-full"
                hoverable={true}
              >
                {/* Doctor Avatar - Tall portrait shape */}
                <div className="w-24 h-32 rounded-2xl overflow-hidden border border-secondary/20 shrink-0 shadow-sm">
                  <img src={doc.img} alt={doc.name} className="w-full h-full object-cover" />
                </div>
                
                {/* Right: Info & Quote */}
                <div className="flex flex-col justify-between flex-1 min-w-0 h-full text-center sm:text-left mt-3 sm:mt-0">
                  <div>
                    <h4 className="text-sm font-bold text-text dark:text-white font-display leading-tight">
                      {doc.name}
                    </h4>
                    <span className="text-[9px] font-bold text-primary dark:text-primary-light uppercase tracking-wider mt-1 block">
                      {doc.specialty}
                    </span>
                  </div>
                  <div className="relative mt-4 flex-1 flex flex-col justify-center sm:justify-end text-center sm:text-left">
                    <Quote className="w-5 h-5 text-secondary/15 absolute -top-1.5 left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 transform -scale-x-100 shrink-0" />
                    <p className="text-[11px] text-text-muted dark:text-gray-400 italic leading-relaxed px-4 sm:px-0 sm:pl-5 font-medium">
                      "{doc.quote}"
                    </p>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </section>
  );
};

export default DoctorShowcase;
