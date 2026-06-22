import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import GlassCard from '../common/GlassCard.jsx';
import SectionHeader from '../common/SectionHeader.jsx';
import GradientButton from '../common/GradientButton.jsx';

// Local Assets
import nutsImage from '../../assets/images/nutrition/nuts.png';

export const NutritionSection = () => {
  const [openIndex, setOpenIndex] = useState(0);
  const navigate = useNavigate();

  const handleToggle = (index) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  const foodImages = [
    { name: 'Berries & Antioxidants', url: 'https://images.unsplash.com/photo-1518635017498-87f514b751ba?w=400&q=70&fit=crop' },
    { name: 'Leafy Greens & Fiber', url: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=70&fit=crop' },
    { name: 'Healthy Nuts & Fats', url: nutsImage },
    { name: 'Cruciferous Vegetables', url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&q=70&fit=crop' }
  ];

  const accordions = [
    {
      title: 'Anti-Inflammatory Foods',
      emoji: '🫐',
      desc: 'Sustained systemic inflammation is a driver of ovulation disruptions and insulin resistance.',
      foods: [
        { name: 'Wild Berries', detail: 'Rich in polyphenols to lower metabolic stress markers.' },
        { name: 'Fatty Salmon', detail: 'Packed with Omega-3 fatty acids to reduce uterine cramps.' },
        { name: 'Turmeric & Ginger', detail: 'Contains curcumin to downregulate inflammatory cytokines.' }
      ]
    },
    {
      title: 'Hormone-Balancing Nutrients',
      emoji: '🥑',
      desc: 'Healthy cholesterol is the building block for all estrogen, progesterone, and thyroid hormone synthesis.',
      foods: [
        { name: 'Avocados', detail: 'Provides monounsaturated fats and potassium to manage adrenal strain.' },
        { name: 'Pumpkin Seeds', detail: 'High in zinc to encourage follicle development and progesterone output.' },
        { name: 'Brazil Nuts', detail: 'Excellent source of selenium to support T4-to-T3 thyroid conversion.' }
      ]
    },
    {
      title: 'Blood Sugar Management',
      emoji: '🥬',
      desc: 'Insulin spikes trigger the ovaries to overproduce testosterone, a central driver of PCOS.',
      foods: [
        { name: 'Cinnamon extract', detail: 'Enhances cellular insulin sensitivity in skeletal muscles.' },
        { name: 'Chia & Flaxseeds', detail: 'High soluble fiber to retard carbohydrate absorption rates.' },
        { name: 'Apple Cider Vinegar', detail: 'Blunts postprandial glucose curves when taken before meals.' }
      ]
    },
    {
      title: 'Cycle-Supportive Eating',
      emoji: '🍠',
      desc: 'Eating dynamically with your menstrual cycle phases provides necessary building blocks when needed.',
      foods: [
        { name: 'Sweet Potatoes', detail: 'Provides vitamin A to support corpus luteum progesterone production.' },
        { name: 'Spinach & Kale', detail: 'Replaces iron lost during the menstrual phase to combat fatigue.' },
        { name: 'Broccoli & Cauliflower', detail: 'Contains DIM to aid liver detoxification of excess estrogen.' }
      ]
    }
  ];

  return (
    <section id="nutrition" className="bg-gradient-to-br from-[#F0FFF7] via-white to-[#FFF8FB] dark:from-surfaceDark-primary dark:via-surfaceDark-secondary dark:to-surfaceDark-primary py-20 overflow-hidden select-none">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Section Header */}
        <SectionHeader
          eyebrow="Hormonal Nutrition"
          title="Eat for Your {Hormonal Health}"
          subtitle="Align your plate with your endocrine cycles to optimize blood sugar, reduce androgen levels, and stabilize thyroid metabolic functions."
          className="mb-16"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: 2x2 Food Photography Grid (5 cols) */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            {foodImages.map((img, idx) => (
              <div
                key={idx}
                className="relative aspect-square rounded-2xl overflow-hidden group border border-accent/15 shadow-sm"
              >
                <img
                  src={img.url}
                  alt={img.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                {/* Hover Caption */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center p-3 text-center">
                  <span className="text-[10px] font-bold text-white uppercase tracking-wider leading-relaxed">
                    {img.name}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Right Column: Benefits Accordion & plan CTA (7 cols) */}
          <div className="lg:col-span-7 flex flex-col items-start text-left lg:pl-6">
            <span className="text-[10px] font-bold text-accent-dark uppercase tracking-widest leading-none mb-6">
              Hormonal Balance Benefits
            </span>

            {/* Accordion Panels */}
            <div className="flex flex-col gap-3.5 w-full mb-8">
              {accordions.map((item, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div
                    key={idx}
                    className="border border-accent/20 rounded-[20px] overflow-hidden bg-white/40 dark:bg-surfaceDark-secondary/40 backdrop-blur-md"
                  >
                    <button
                      onClick={() => handleToggle(idx)}
                      className="w-full flex justify-between items-center p-4 text-xs font-bold text-gray-800 dark:text-white focus:outline-none"
                    >
                      <span className="flex items-center gap-3">
                        <span className="text-base">{item.emoji}</span>
                        <span className="font-display font-medium text-sm text-text dark:text-white">
                          {item.title}
                        </span>
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${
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
                          className="border-t border-accent/10"
                        >
                          <div className="p-4 flex flex-col gap-4">
                            <p className="text-[11px] text-text-muted dark:text-gray-400 leading-relaxed font-medium">
                              {item.desc}
                            </p>
                            
                            {/* Nested food list */}
                            <div className="flex flex-col gap-2.5 pl-2">
                              {item.foods.map((food, fIdx) => (
                                <div key={fIdx} className="flex flex-col text-xs text-text dark:text-gray-200">
                                  <span className="font-bold text-accent-dark flex items-center gap-1.5">
                                    • {food.name}
                                  </span>
                                  <span className="text-[10px] text-gray-400 pl-3 leading-relaxed mt-0.5">
                                    {food.detail}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* Nutrition Plan CTA */}
            <GradientButton
              variant="accent"
              onClick={() => navigate('/nutrition')}
              icon={<Sparkles className="w-4 h-4" />}
              className="px-8 py-4 text-xs font-extrabold"
            >
              Generate My Nutrition Plan
            </GradientButton>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NutritionSection;
