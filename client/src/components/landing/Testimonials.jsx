import React from 'react';
import { Star } from 'lucide-react';
import GlassCard from '../common/GlassCard.jsx';
import SectionHeader from '../common/SectionHeader.jsx';

// Local Assets
import aditiNair from '../../assets/images/testimonials/aditi_nair.png';
import divyaSharma from '../../assets/images/testimonials/divya_sharma.png';
import suhanaDeshmukh from '../../assets/images/testimonials/suhana_deshmukh.png';

export const Testimonials = () => {
  const reviews = [
    {
      name: 'Aditi Nair',
      condition: 'PCOS Screening',
      img: aditiNair,
      text: 'FemWell AI helped me realize the link between my sugar cravings and insulin resistance. The personalized nutrition tips have been a game changer!'
    },
    {
      name: 'Meera Iyer',
      condition: 'Hypothyroidism Log',
      img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&q=80&fit=crop',
      text: 'I logged my fatigue and weight trends for 3 months. Exporting the health passport PDF made my clinic visit with Dr. Karthika Reddy so much more productive.'
    },
    {
      name: 'Priyanka Sen',
      condition: 'Fibroids Assessment',
      img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&q=80&fit=crop',
      text: 'Finding objective risk indicators for my pelvic cramps gave me the courage to request an ultrasound. Highly recommend this screening.'
    },
    {
      name: 'Dr. Kavita Reddy',
      condition: 'Platform Clinician',
      img: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&q=80&fit=crop',
      text: 'As a gynecologist, seeing patients bring structured symptom metrics and macro charts makes diagnostic consultations twice as efficient.'
    },
    {
      name: 'Ananya Rao',
      condition: 'Cycle Irregularities',
      img: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=150&q=80&fit=crop',
      text: 'The calendar predictions and standard deviation cycle calculator flagged my irregularities. The yoga poses have greatly reduced my cramps.'
    },
    {
      name: 'Riddhi Patel',
      condition: 'PCOD Management',
      img: 'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=150&q=80&fit=crop',
      text: 'No generic suggestions here. The AI nutrition swap meal lets me eat delicious Indian food while balancing my blood sugar.'
    },
    {
      name: 'Divya Sharma',
      condition: 'Thyroid Monitor',
      img: divyaSharma,
      text: 'Uploading blood reports and extracting hormonal levels automatically saved me from manual logging. Excellent OCR feature!'
    },
    {
      name: 'Suhana Deshmukh',
      condition: 'Hormonal Wellness',
      img: suhanaDeshmukh,
      text: 'The chatbot answered all my anxious questions about ovarian cysts in clear, clinical language. A wonderful preventive companion.'
    }
  ];

  // Repeat the array to create a seamless infinite loop animation
  const repeatedReviews = [...reviews, ...reviews];

  return (
    <section className="bg-gradient-to-b from-white to-[#FFF8FB] dark:from-surfaceDark-primary dark:to-surfaceDark-secondary py-20 overflow-hidden select-none">
      
      {/* Section Header */}
      <SectionHeader
        eyebrow="User Testimonials"
        title="Stories of Women {Taking Control}"
        subtitle="Read how our preventative screeners and clinical dashboards empower women to take charge of their reproductive health."
        className="mb-16"
      />

      {/* Infinite scrolling carousel container */}
      <div className="relative w-full flex items-center justify-start overflow-hidden py-4">
        {/* Left/Right fading gradient mask for depth */}
        <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-white dark:from-surfaceDark-primary to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-white dark:from-surfaceDark-primary to-transparent z-10 pointer-events-none" />

        {/* Scroll Track */}
        <div className="animate-infinite-scroll flex gap-6">
          {repeatedReviews.map((rev, idx) => (
            <GlassCard
              key={idx}
              className="w-[300px] md:w-[320px] shrink-0 text-left p-6 border-primary/10 shadow-glass bg-[#FFF8FB]/80 dark:bg-surfaceDark-tertiary/60"
              hoverable={false}
            >
              {/* Star Rating */}
              <div className="flex gap-1 mb-4 text-primary">
                {Array.from({ length: 5 }).map((_, sIdx) => (
                  <Star key={sIdx} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>

              {/* Text Quote */}
              <p className="text-[11px] md:text-xs text-text-muted dark:text-gray-400 font-medium leading-relaxed mb-6 italic">
                "{rev.text}"
              </p>

              {/* User Bio */}
              <div className="flex items-center gap-3 border-t border-primary/5 pt-4">
                <div className="w-9 h-9 rounded-full overflow-hidden border border-primary/20 shrink-0">
                  <img src={rev.img} alt={rev.name} className="w-full h-full object-cover" />
                </div>
                <div>
                  <h4 className="text-[11px] font-bold text-text dark:text-white font-display">
                    {rev.name}
                  </h4>
                  <span className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mt-0.5 block">
                    {rev.condition}
                  </span>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
