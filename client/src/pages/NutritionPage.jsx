import React, { useState, useEffect } from 'react';
import api from '../services/api.js';
import GlassCard from '../components/common/GlassCard.jsx';
import GradientButton from '../components/common/GradientButton.jsx';
import SectionHeader from '../components/common/SectionHeader.jsx';
import Loader from '../components/common/Loader.jsx';
import { 
  GlassWater, Utensils, RefreshCw, ChevronRight, Apple, Heart, Activity, Flame, Award, ChevronDown, ChevronUp
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

export const NutritionPage = () => {
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState(null);
  const [water, setWater] = useState(0);
  const [weeklyData, setWeeklyData] = useState([]);
  const [swappingMeal, setSwappingMeal] = useState(null);
  
  // Accordion status for AI tips
  const [expandedTip, setExpandedTip] = useState(null);

  const fetchNutritionData = async () => {
    try {
      const planRes = await api.get('/nutrition/plan');
      setPlan(planRes.data.data);

      const waterRes = await api.get('/nutrition/water');
      setWater(waterRes.data.data?.waterIntake || 0);

      const weeklyRes = await api.get('/nutrition/weekly');
      setWeeklyData(weeklyRes.data.data || []);
    } catch (err) {
      console.error('[NutritionPage] Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNutritionData();
  }, []);

  const handleAddWater = async () => {
    try {
      const res = await api.post('/nutrition/water', { amount: 250 });
      setWater(res.data.data?.waterIntake || 0);
      // Refresh weekly chart
      const weeklyRes = await api.get('/nutrition/weekly');
      setWeeklyData(weeklyRes.data.data || []);
    } catch (err) {
      console.error('[NutritionPage] Error updating water:', err);
    }
  };

  const handleSwapMeal = async (mealType) => {
    setSwappingMeal(mealType);
    try {
      const res = await api.post('/nutrition/swap-meal', { mealType });
      setPlan(res.data.data);
    } catch (err) {
      console.error('[NutritionPage] Error swapping meal:', err);
    } finally {
      setSwappingMeal(null);
    }
  };

  // Water level percentage calculations
  const waterTarget = 2000; // 2L target
  const waterPercent = Math.min(Math.round((water / waterTarget) * 100), 100);
  const waterFillRatio = Math.min(water / waterTarget, 1);

  // Recommendations data
  const recommendedFoods = {
    fruits: [
      { name: 'Pomegranate', benefit: 'Increases blood flow, rich in hormonal iron, counters cell strain.', img: 'https://images.unsplash.com/photo-1596384210609-b695a4fa4312?w=400&q=70&fit=crop' },
      { name: 'Papaya', benefit: 'Aids digestive bloating, regulates estrogen levels, loaded with Vitamin C.', img: 'https://images.unsplash.com/photo-1517434324-1db605ff03bc?w=400&q=70&fit=crop' },
      { name: 'Avocado', benefit: 'Supplies essential monosaturated fats supporting healthy hormone synthesis.', img: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&q=70&fit=crop' }
    ],
    vegetables: [
      { name: 'Broccoli', benefit: 'Contains Indole-3-carbinol which promotes estrogen detoxification.', img: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=400&q=70&fit=crop' },
      { name: 'Spinach', benefit: 'High in magnesium and non-heme iron to combat flow fatigue.', img: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=70&fit=crop' },
      { name: 'Sweet Potato', benefit: 'Complex slow-release carbs that control cortisol stress spike lines.', img: 'https://images.unsplash.com/photo-1590005354167-6da97870c913?w=400&q=70&fit=crop' }
    ]
  };

  const aiTips = [
    {
      title: 'Balancing Insulin via Low-GI Selections',
      content: 'Eating complex grains and legumes instead of refined flour is the single most effective way to manage insulin surges. Elevated insulin directly stimulates the ovaries to overproduce androgens, driving PCOS severity.'
    },
    {
      title: 'Supporting Estrogen Clearance in Luteal Phase',
      content: 'Cruciferous vegetables contain compounds that aid the liver in detoxifying excess estrogen. This helps balance the estrogen-to-progesterone ratio, lowering PMS cramps and heavy flows.'
    },
    {
      title: 'Essential Fatty Acids for Endocrine Health',
      content: 'Healthy hormones require fat building blocks. Integrating raw walnuts, flaxseeds, and fatty fish provides Omega-3s that decrease pelvic inflammatory responses related to endometriosis.'
    }
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader size="lg" />
        <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Compiling Nutri-Logs...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Banner Header */}
      <div className="relative h-44 rounded-3xl overflow-hidden shadow-lg flex items-center p-8 text-white">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=1200&q=80&fit=crop" 
            alt="Healthy fresh foods banner" 
            className="w-full h-full object-cover object-center scale-102 filter brightness-[0.65]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary-900/85 via-secondary-900/40 to-transparent" />
        </div>
        <div className="relative z-10 max-w-md">
          <span className="text-[9px] font-bold uppercase tracking-widest bg-accent-500/35 border border-accent-400/25 px-2.5 py-1 rounded-full backdrop-blur-sm">
            Endocrine Balance Nutrition
          </span>
          <h2 className="text-2xl md:text-3xl font-display font-extrabold mt-3 leading-tight">
            Nourish Your Hormonal Foundations
          </h2>
          <p className="text-[11px] text-gray-200 mt-2 font-medium">
            Personalized meal allocations targeting glycemic controls, mineral recovery, and cellular hydration.
          </p>
        </div>
      </div>

      <SectionHeader 
        eyebrow="Hormonal Meal Planner"
        title="Active Nutrition Plan & Logs"
        subtitle="Manage daily caloric budgets, estimate macro balances, and track daily water goals."
      />

      {/* Main Splits: Meal planner & Water Tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns: Meal Cards Grid */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-widest flex items-center gap-2">
              <Utensils className="w-4.5 h-4.5 text-primary-500" />
              {plan?.planType || 'Personalized Endocrine Plan'}
            </h3>
            <span className="text-[10px] font-bold text-primary-500 uppercase tracking-widest bg-primary-50 dark:bg-primary-950/20 px-2.5 py-1 rounded-full">
              Target: {plan?.dailyCaloriesTarget || 1850} kcal
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {plan && Object.keys(plan.meals).map((mealKey) => {
              const meal = plan.meals[mealKey];
              const isSwapping = swappingMeal === mealKey;
              return (
                <GlassCard key={mealKey} className="overflow-hidden flex flex-col justify-between p-5 relative">
                  
                  {/* Meal Header & image */}
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-[10px] font-bold text-secondary-500 dark:text-secondary-400 uppercase tracking-widest">
                        {mealKey}
                      </span>
                      <button
                        onClick={() => handleSwapMeal(mealKey)}
                        disabled={isSwapping}
                        className="p-1.5 bg-gray-50 hover:bg-gray-100 dark:bg-surface-darkTertiary dark:hover:bg-surface-darkTertiary/80 rounded-xl transition-all duration-200 text-gray-500 dark:text-gray-300 hover:rotate-180 duration-500"
                        title="Swap meal with AI"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isSwapping ? 'animate-spin' : ''}`} />
                      </button>
                    </div>

                    <div className="h-28 w-full rounded-2xl overflow-hidden mb-3.5 border border-gray-100 dark:border-surface-darkTertiary">
                      <img 
                        src={meal.imageUrl || 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=400'} 
                        alt={meal.name}
                        className="w-full h-full object-cover object-center"
                      />
                    </div>

                    <h4 className="text-xs font-bold text-gray-800 dark:text-white leading-tight">
                      {meal.name}
                    </h4>

                    {/* Items bullet */}
                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {meal.items.map((it, idx) => (
                        <span key={idx} className="text-[9px] font-semibold text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-surface-darkTertiary/30 px-2 py-0.5 rounded-full border border-gray-100/50 dark:border-transparent">
                          {it}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Meal footer - calories & macros */}
                  <div className="mt-5 pt-3.5 border-t border-gray-100 dark:border-surface-darkTertiary flex items-center justify-between">
                    <span className="text-[11px] font-extrabold text-gray-700 dark:text-gray-200 font-mono">
                      {meal.calories} kcal
                    </span>
                    <div className="flex gap-2.5 text-[9px] font-bold uppercase tracking-wider text-gray-400">
                      <span>P: <span className="font-mono font-extrabold text-gray-600 dark:text-gray-200">{meal.macros.protein}g</span></span>
                      <span>C: <span className="font-mono font-extrabold text-gray-600 dark:text-gray-200">{meal.macros.carbs}g</span></span>
                      <span>F: <span className="font-mono font-extrabold text-gray-600 dark:text-gray-200">{meal.macros.fat}g</span></span>
                    </div>
                  </div>

                </GlassCard>
              );
            })}
          </div>
        </div>

        {/* Right Column: SVG Water Glass Tracker & AI Tips */}
        <div className="flex flex-col gap-6">
          <GlassCard variant="rose" className="p-6 flex flex-col items-center text-center justify-between">
            <div className="w-full flex justify-between items-center mb-4 border-b border-primary-200/50 pb-3">
              <span className="text-[10px] font-bold text-primary-600 dark:text-primary-300 uppercase tracking-widest flex items-center gap-1.5">
                <GlassWater className="w-4 h-4" />
                Hydration Tracker
              </span>
              <span className="text-[10px] font-bold text-gray-400 font-mono">Goal: 2000ml</span>
            </div>

            {/* SVG Water Glass filling trapezoid */}
            <div className="relative my-4 flex items-center justify-center">
              <svg viewBox="0 0 100 120" className="w-24 h-28 text-primary-200 drop-shadow-md">
                {/* Mask/Clip for water filling */}
                <defs>
                  <clipPath id="cupClip">
                    <path d="M22 15 L32 108 L68 108 L78 15 Z" />
                  </clipPath>
                </defs>
                
                {/* Cup Outline background */}
                <path d="M20 12 L30 110 L70 110 L80 12 Z" fill="none" stroke="#FF8FB3" strokeWidth="4" strokeLinecap="round" />
                
                {/* Water level fill (clipped inside cup shape) */}
                <g clipPath="url(#cupClip)">
                  <rect 
                    x="10" 
                    y={110 - 100 * waterFillRatio} 
                    width="80" 
                    height="100" 
                    fill="#3B82F6" 
                    opacity="0.8" 
                    className="transition-all duration-700 ease-out"
                  />
                  {/* Subtle waves */}
                  {waterPercent > 0 && (
                    <path 
                      d={`M 10 ${110 - 100 * waterFillRatio} Q 30 ${106 - 100 * waterFillRatio}, 50 ${110 - 100 * waterFillRatio} T 90 ${110 - 100 * waterFillRatio} L 90 120 L 10 120 Z`}
                      fill="#60A5FA" 
                      opacity="0.5"
                      className="transition-all duration-700 ease-out"
                    />
                  )}
                </g>
              </svg>

              {/* Centered Percentage readout */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
                <span className="text-xl font-extrabold font-mono text-gray-800 dark:text-white leading-none">
                  {water}
                </span>
                <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">ml</span>
              </div>
            </div>

            <p className="text-[10px] text-gray-500 font-bold mt-2">
              {waterPercent}% of daily hydration complete
            </p>

            <GradientButton 
              variant="primary" 
              fullWidth 
              onClick={handleAddWater}
              className="mt-6"
            >
              Log +250ml Glass
            </GradientButton>
          </GlassCard>

          {/* AI Tips Accordion */}
          <GlassCard className="p-6">
            <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Apple className="w-4.5 h-4.5 text-primary-500" />
              AI Nutrition Insights
            </h3>

            <div className="flex flex-col gap-2.5">
              {aiTips.map((tip, idx) => {
                const isOpen = expandedTip === idx;
                return (
                  <div key={idx} className="border border-gray-100 dark:border-surface-darkTertiary rounded-2xl overflow-hidden transition-all duration-200">
                    <button
                      type="button"
                      onClick={() => setExpandedTip(isOpen ? null : idx)}
                      className="w-full flex items-center justify-between p-3.5 bg-gray-50/50 dark:bg-surface-darkSecondary/30 text-left text-xs font-bold text-gray-700 dark:text-gray-200"
                    >
                      <span className="pr-4">{tip.title}</span>
                      {isOpen ? <ChevronUp className="w-4 h-4 text-gray-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />}
                    </button>
                    
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <p className="p-4 text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed border-t border-gray-100 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary">
                            {tip.content}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Horizontal Food Carousels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <GlassCard className="p-6">
          <h3 className="text-xs font-bold text-primary-500 uppercase tracking-widest mb-4 flex items-center gap-1.5">
            <Apple className="w-4.5 h-4.5" />
            Target Fruits for Endocrine Health
          </h3>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
            {recommendedFoods.fruits.map((food, idx) => (
              <div key={idx} className="flex-shrink-0 w-48 bg-white/40 dark:bg-surface-darkSecondary/40 border border-gray-100 dark:border-surface-darkTertiary p-3 rounded-2xl flex flex-col gap-2">
                <div className="h-24 w-full rounded-xl overflow-hidden">
                  <img src={food.img} alt={food.name} className="w-full h-full object-cover object-center hover:scale-105 transition duration-300" />
                </div>
                <h4 className="text-xs font-bold text-gray-800 dark:text-white">{food.name}</h4>
                <p className="text-[10px] text-gray-400 leading-tight">{food.benefit}</p>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <h3 className="text-xs font-bold text-accent-500 uppercase tracking-widest mb-4 flex items-center gap-1.5">
            <Apple className="w-4.5 h-4.5" />
            Target Vegetables for Detoxification
          </h3>
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-thin">
            {recommendedFoods.vegetables.map((food, idx) => (
              <div key={idx} className="flex-shrink-0 w-48 bg-white/40 dark:bg-surface-darkSecondary/40 border border-gray-100 dark:border-surface-darkTertiary p-3 rounded-2xl flex flex-col gap-2">
                <div className="h-24 w-full rounded-xl overflow-hidden">
                  <img src={food.img} alt={food.name} className="w-full h-full object-cover object-center hover:scale-105 transition duration-300" />
                </div>
                <h4 className="text-xs font-bold text-gray-800 dark:text-white">{food.name}</h4>
                <p className="text-[10px] text-gray-400 leading-tight">{food.benefit}</p>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Weekly Macros Stacked Bar Chart */}
      <GlassCard className="p-6">
        <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-6 flex items-center gap-2">
          <Activity className="w-4.5 h-4.5 text-primary-500" />
          Weekly Macronutrient Distribution (g)
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData} margin={{ top: 20, right: 10, left: -25, bottom: 0 }}>
              <XAxis dataKey="day" stroke="#A3A3A3" fontSize={10} tickLine={false} />
              <YAxis stroke="#A3A3A3" fontSize={10} tickLine={false} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.9)', 
                  border: '1px solid #E5E5E5', 
                  borderRadius: '12px',
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '11px'
                }} 
              />
              <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
              <Bar dataKey="protein" stackId="a" fill="#FF6B9A" name="Protein (g)" radius={[0, 0, 0, 0]} />
              <Bar dataKey="carbs" stackId="a" fill="#9B87F5" name="Carbs (g)" radius={[0, 0, 0, 0]} />
              <Bar dataKey="fat" stackId="a" fill="#7ED6A7" name="Fat (g)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  );
};

export default NutritionPage;
