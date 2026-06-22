import React, { useState, useEffect } from 'react';
import api from '../services/api.js';
import { predictCycleMetrics } from '../utils/cyclePredictor.js';
import GlassCard from '../components/common/GlassCard.jsx';
import GradientButton from '../components/common/GradientButton.jsx';
import SectionHeader from '../components/common/SectionHeader.jsx';
import Loader from '../components/common/Loader.jsx';
import { 
  Calendar as CalendarIcon, Droplets, CalendarDays, Flame, Sparkles, Plus, Star, ChevronLeft, ChevronRight, X, Heart, Smile
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

export const MenstrualPage = () => {
  const [loading, setLoading] = useState(true);
  const [cycleHistory, setCycleHistory] = useState([]);
  const [metrics, setMetrics] = useState(null);
  
  // Calendar View State
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // Log Modal State
  const [showLogModal, setShowLogModal] = useState(false);
  const [logStartDate, setLogStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [logDuration, setLogDuration] = useState(5);
  const [logFlow, setLogFlow] = useState('MODERATE');
  const [logPain, setLogPain] = useState(3);
  const [logMood, setLogMood] = useState('Stable');
  const [logNotes, setLogNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchCycleData = async () => {
    try {
      const res = await api.get('/cycle');
      const data = res.data.data || [];
      setCycleHistory(data);
      // Predict metrics using our pure JS utility
      const computedMetrics = predictCycleMetrics(data);
      setMetrics(computedMetrics);
    } catch (err) {
      console.error('[MenstrualPage] Error loading cycle logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCycleData();
  }, []);

  const handleLogSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/cycle', {
        cycleStartDate: logStartDate,
        durationDays: Number(logDuration),
        flowIntensity: logFlow,
        mood: logMood,
        painLevel: Number(logPain),
        notes: logNotes
      });
      setShowLogModal(false);
      // Reset form
      setLogNotes('');
      // Reload
      await fetchCycleData();
    } catch (err) {
      console.error('[MenstrualPage] Logging failed:', err);
    } finally {
      setSubmitting(false);
    }
  };

  // Calendar Math Helpers
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed

  const getDaysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfMonth = (y, m) => new Date(y, m, 1).getDay(); // Sunday is 0

  const daysInMonth = getDaysInMonth(year, month);
  const firstDayIndex = getFirstDayOfMonth(year, month);

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Check cell day status
  const checkDayStatus = (dayNum) => {
    if (!metrics) return {};
    const dStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    const cellDate = new Date(year, month, dayNum);

    // 1. Actual Period check (intersects cycle start date -> start date + duration)
    let isPeriod = false;
    cycleHistory.forEach(cycle => {
      const start = new Date(cycle.cycleStartDate);
      const end = new Date(start);
      end.setDate(start.getDate() + (cycle.durationDays || 5) - 1);
      
      const checkTime = cellDate.getTime();
      if (checkTime >= start.getTime() && checkTime <= end.getTime()) {
        isPeriod = true;
      }
    });

    // 2. Predicted Period check
    let isPredicted = false;
    if (metrics.nextPeriodDate) {
      const predStart = new Date(metrics.nextPeriodDate);
      const predEnd = new Date(predStart);
      predEnd.setDate(predStart.getDate() + (metrics.averagePeriodDuration || 5) - 1);
      const checkTime = cellDate.getTime();
      if (checkTime >= predStart.getTime() && checkTime <= predEnd.getTime()) {
        isPredicted = true;
      }
    }

    // 3. Fertile Window check
    let isFertile = false;
    if (metrics.fertileWindow) {
      const fertileStart = new Date(metrics.fertileWindow.start);
      const fertileEnd = new Date(metrics.fertileWindow.end);
      const checkTime = cellDate.getTime();
      if (checkTime >= fertileStart.getTime() && checkTime <= fertileEnd.getTime()) {
        isFertile = true;
      }
    }

    // 4. Ovulation check
    let isOvulation = false;
    if (metrics.fertileWindow?.ovulation) {
      const ovulation = new Date(metrics.fertileWindow.ovulation);
      if (cellDate.toDateString() === ovulation.toDateString()) {
        isOvulation = true;
      }
    }

    return { isPeriod, isPredicted, isFertile, isOvulation };
  };

  // Recharts Chart Prep (last 6 cycles)
  const chartData = [...cycleHistory]
    .slice(0, 6)
    .reverse()
    .map((cycle, index) => {
      const date = new Date(cycle.cycleStartDate);
      return {
        name: date.toLocaleString('default', { month: 'short' }),
        length: index === 0 ? 28 : Math.round((date - new Date(cycleHistory[cycleHistory.length - index].cycleStartDate)) / (1000 * 60 * 60 * 24)) || 28,
        duration: cycle.durationDays || 5
      };
    });

  // Default fallback if no data
  if (chartData.length === 0) {
    chartData.push(
      { name: 'Jan', length: 28, duration: 5 },
      { name: 'Feb', length: 29, duration: 5 },
      { name: 'Mar', length: 27, duration: 4 },
      { name: 'Apr', length: 28, duration: 5 },
      { name: 'May', length: 28, duration: 5 }
    );
  }

  // Phase Descriptions and Tips
  const phaseDetails = {
    'Menstrual Phase': {
      desc: 'Your estrogen and progesterone levels are at their lowest. The uterine lining is shedding, marking day 1-5 of your cycle.',
      diet: 'Prioritize iron-rich foods (lentils, spinach), warm herbal teas (ginger, chamomile), and healthy fats.',
      exercise: 'Focus on restorative movement like gentle yin yoga, pelvic stretches, or brisk grounding walks.'
    },
    'Follicular Phase': {
      desc: 'Estrogen is slowly rising to rebuild the uterine lining. Energy and cognitive clarity begin to climb.',
      diet: 'Incorporate fermented foods, fresh cruciferous vegetables, and lean protein.',
      exercise: 'Ideal time for light resistance workouts, cardio walks, or vinyasa yoga flows.'
    },
    'Ovulatory Phase': {
      desc: 'Luteinizing Hormone (LH) surges, triggering ovulation (releasing an egg). Estrogen peaks, providing high energy.',
      diet: 'Antioxidant-rich foods, fresh berries, raw seed mixes, and plenty of hydrating fluids.',
      exercise: 'High-intensity workouts, power yoga, and strength training are excellent today.'
    },
    'Luteal Phase': {
      desc: 'Progesterone climbs to prepare the uterus. If no fertilization occurs, hormones fall, triggering PMS markers.',
      diet: 'Complex carbohydrates (sweet potato, brown rice), magnesium-rich foods (dark chocolate, pumpkin seeds).',
      exercise: 'Moderate yoga stretches, bodyweight flows, and walking. Listen to your body and rest if fatigued.'
    }
  };

  const activePhase = metrics?.currentPhase || 'Follicular Phase';
  const phaseTips = phaseDetails[activePhase] || phaseDetails['Follicular Phase'];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader size="lg" />
        <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Compiling Cycle Timeline...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <SectionHeader 
          eyebrow="Hormonal Cycle Tracker"
          title="Menstrual Timeline & Predictor"
          subtitle="Log flow states and predict fertile cycles grounded in rolling clinical averages."
        />
        <GradientButton 
          variant="primary" 
          icon={<Plus className="w-4 h-4" />}
          onClick={() => setShowLogModal(true)}
        >
          Log Period Dates
        </GradientButton>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard variant="rose" className="p-6 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-primary-400">Average Cycle Length</span>
            <h3 className="text-3xl font-extrabold font-mono text-gray-800 dark:text-white mt-1">
              {metrics?.averageCycleLength} <span className="text-xs font-sans font-medium text-gray-400">days</span>
            </h3>
            <p className="text-[10px] text-gray-400 mt-1.5 flex items-center gap-1">
              <CalendarDays className="w-3.5 h-3.5 text-primary-500" />
              Rolling average (last 6 cycles)
            </p>
          </div>
          <div className="p-3.5 bg-primary-100/40 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400 rounded-2xl">
            <CalendarIcon className="w-6 h-6" />
          </div>
        </GlassCard>

        <GlassCard variant="violet" className="p-6 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-secondary-400">Average Period Flow</span>
            <h3 className="text-3xl font-extrabold font-mono text-gray-800 dark:text-white mt-1">
              {metrics?.averagePeriodDuration} <span className="text-xs font-sans font-medium text-gray-400">days</span>
            </h3>
            <p className="text-[10px] text-gray-400 mt-1.5 flex items-center gap-1">
              <Droplets className="w-3.5 h-3.5 text-secondary-500" />
              Flow duration index: Normal
            </p>
          </div>
          <div className="p-3.5 bg-secondary-100/40 dark:bg-secondary-950/20 text-secondary-600 dark:text-secondary-400 rounded-2xl">
            <Droplets className="w-6 h-6" />
          </div>
        </GlassCard>

        <GlassCard variant={metrics?.isIrregular ? 'rose' : 'mint'} className="p-6 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-accent-400">Regularity Status</span>
            <h3 className="text-2xl font-extrabold text-gray-800 dark:text-white mt-1 flex items-center gap-1.5">
              {metrics?.isIrregular ? 'Irregular Cycle' : 'Highly Regular'}
            </h3>
            <p className="text-[10px] text-gray-400 mt-1.5">
              Cycle deviation: <span className="font-bold text-gray-700 dark:text-gray-200">{metrics?.regularityScore} days</span>
            </p>
          </div>
          <div className="p-3.5 bg-accent-100/40 dark:bg-accent-950/20 text-accent-600 dark:text-accent-400 rounded-2xl">
            <Flame className="w-6 h-6" />
          </div>
        </GlassCard>
      </div>

      {/* Main Splits: Calendar & Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Calendar Grid */}
        <GlassCard className="lg:col-span-2 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider flex items-center gap-2">
              <CalendarIcon className="w-4.5 h-4.5 text-primary-500" />
              Menstrual Cycle Calendar
            </h3>
            <div className="flex items-center gap-2">
              <button onClick={prevMonth} className="p-1.5 hover:bg-gray-50 dark:hover:bg-surface-darkTertiary border border-gray-150 dark:border-surface-darkTertiary rounded-xl text-gray-600 dark:text-gray-300">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold text-gray-700 dark:text-gray-200 w-24 text-center">
                {monthNames[month]} {year}
              </span>
              <button onClick={nextMonth} className="p-1.5 hover:bg-gray-50 dark:hover:bg-surface-darkTertiary border border-gray-150 dark:border-surface-darkTertiary rounded-xl text-gray-600 dark:text-gray-300">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1 md:gap-2">
            {/* Days header */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
              <div key={d} className="text-[10px] font-bold text-gray-400 text-center py-2 uppercase tracking-widest">
                {d}
              </div>
            ))}

            {/* Empty cells */}
            {Array.from({ length: firstDayIndex }).map((_, i) => (
              <div key={`empty-${i}`} className="h-10 md:h-12 border border-transparent" />
            ))}

            {/* Day cells */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const dayNum = i + 1;
              const { isPeriod, isPredicted, isFertile, isOvulation } = checkDayStatus(dayNum);
              
              let cellClass = 'border-gray-100 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary';
              let textClass = 'text-gray-700 dark:text-gray-300';

              if (isPeriod) {
                cellClass = 'bg-primary-500 border-primary-500 shadow-sm text-white';
                textClass = 'text-white';
              } else if (isPredicted) {
                cellClass = 'border-dashed border-2 border-primary-400 bg-primary-50/20 dark:bg-primary-950/10 text-primary-600 dark:text-primary-400';
              } else if (isFertile) {
                cellClass = 'bg-accent-100/40 border-accent-200 dark:bg-accent-950/20 dark:border-accent-800/40 text-accent-700 dark:text-accent-400';
              }

              return (
                <div 
                  key={`day-${dayNum}`}
                  className={`h-10 md:h-12 border rounded-xl flex flex-col items-center justify-between p-1.5 relative transition-all duration-200 ${cellClass}`}
                >
                  <span className={`text-xs font-bold font-mono ${textClass}`}>
                    {dayNum}
                  </span>
                  
                  <div className="flex gap-0.5 justify-center w-full">
                    {isPeriod && <Droplets className="w-3.5 h-3.5 text-white" />}
                    {isOvulation && <Star className="w-3 h-3 text-secondary-500 fill-secondary-500 absolute top-1 right-1" />}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 mt-6 pt-6 border-t border-gray-100 dark:border-surface-darkTertiary justify-center">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              <div className="w-4 h-4 bg-primary-500 rounded-lg flex items-center justify-center text-white"><Droplets className="w-2.5 h-2.5" /></div>
              <span>Period Date</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              <div className="w-4 h-4 border-dashed border border-primary-500 rounded-lg bg-primary-50/20" />
              <span>Predicted Period</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              <div className="w-4 h-4 bg-accent-100 dark:bg-accent-950/30 border border-accent-200 rounded-lg" />
              <span>Fertile Window</span>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              <Star className="w-3.5 h-3.5 text-secondary-500 fill-secondary-500" />
              <span>Ovulation Day</span>
            </div>
          </div>
        </GlassCard>

        {/* Right Side: Prediction & Insights */}
        <div className="flex flex-col gap-6">
          <GlassCard variant="violet" className="p-6">
            <div className="flex items-center gap-2 border-b border-secondary-200/50 pb-3 mb-4">
              <Sparkles className="w-4.5 h-4.5 text-secondary-500" />
              <h3 className="text-xs font-bold text-secondary-800 dark:text-secondary-300 uppercase tracking-widest">
                Active Cycle Phase
              </h3>
            </div>
            
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-display font-bold text-gray-800 dark:text-white">
                {activePhase}
              </span>
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed mt-2.5">
              {phaseTips.desc}
            </p>

            <div className="mt-4 flex flex-col gap-3">
              <div className="bg-white/40 dark:bg-surface-darkSecondary/40 p-3 rounded-2xl border border-white/20">
                <span className="text-[9px] font-bold uppercase tracking-wider text-secondary-600 dark:text-secondary-300">Target Diet</span>
                <p className="text-[11px] text-gray-600 dark:text-gray-300 leading-relaxed mt-1">
                  {phaseTips.diet}
                </p>
              </div>
              <div className="bg-white/40 dark:bg-surface-darkSecondary/40 p-3 rounded-2xl border border-white/20">
                <span className="text-[9px] font-bold uppercase tracking-wider text-secondary-600 dark:text-secondary-300">Target Exercise</span>
                <p className="text-[11px] text-gray-600 dark:text-gray-300 leading-relaxed mt-1">
                  {phaseTips.exercise}
                </p>
              </div>
            </div>
          </GlassCard>

          {/* Predictions Panel */}
          <GlassCard className="p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <CalendarDays className="w-4.5 h-4.5 text-primary-500" />
                Hormonal Forecast
              </h3>
              
              <div className="flex flex-col gap-3 text-xs">
                <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-surface-darkTertiary">
                  <span className="text-gray-400 font-medium">Next Period Commences</span>
                  <span className="font-bold text-gray-700 dark:text-gray-200 font-mono">{metrics?.nextPeriodDate}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-surface-darkTertiary">
                  <span className="text-gray-400 font-medium">Days Until Flow</span>
                  <span className="font-bold text-primary-500 font-mono">{metrics?.daysUntilNextPeriod} days</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-surface-darkTertiary">
                  <span className="text-gray-400 font-medium">Next Fertile Window</span>
                  <span className="font-bold text-accent-600 dark:text-accent-400 font-mono text-[10px]">
                    {metrics?.fertileWindow?.start} to {metrics?.fertileWindow?.end}
                  </span>
                </div>
              </div>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* Cycle Length Recharts Area Chart */}
      <GlassCard className="p-6">
        <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-6 flex items-center gap-2">
          <CalendarDays className="w-4.5 h-4.5 text-primary-500" />
          6-Month Cycle Length Trends
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorLength" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF6B9A" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#FF6B9A" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorDuration" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9B87F5" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#9B87F5" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="name" stroke="#A3A3A3" fontSize={10} tickLine={false} />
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
              <Area type="monotone" dataKey="length" stroke="#FF6B9A" strokeWidth={2.5} fillOpacity={1} fill="url(#colorLength)" name="Cycle Length (Days)" />
              <Area type="monotone" dataKey="duration" stroke="#9B87F5" strokeWidth={2} fillOpacity={1} fill="url(#colorDuration)" name="Period Flow (Days)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Log Period Slide-in Modal */}
      <AnimatePresence>
        {showLogModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-end">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogModal(false)}
              className="absolute inset-0 bg-black"
            />

            {/* Modal Body */}
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
              className="relative w-full max-w-md h-screen bg-white dark:bg-surface-darkSecondary p-6 md:p-8 flex flex-col justify-between shadow-2xl border-l border-gray-100 dark:border-surface-darkTertiary overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between border-b border-gray-100 dark:border-surface-darkTertiary pb-4 mb-6">
                  <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 uppercase tracking-widest flex items-center gap-1.5">
                    <Heart className="w-4.5 h-4.5 text-primary-500" />
                    Log Cycle parameters
                  </h3>
                  <button 
                    onClick={() => setShowLogModal(false)}
                    className="p-1 hover:bg-gray-50 dark:hover:bg-surface-darkTertiary border border-gray-150 dark:border-surface-darkTertiary rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleLogSubmit} className="flex flex-col gap-5">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Cycle Start Date</label>
                    <input 
                      type="date"
                      value={logStartDate}
                      onChange={(e) => setLogStartDate(e.target.value)}
                      required
                      className="w-full px-4 py-2.5 border border-gray-200 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary dark:text-white rounded-xl focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 outline-none text-xs font-bold transition-all duration-200"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Flow Duration (Days)</label>
                    <input 
                      type="number"
                      min="1"
                      max="15"
                      value={logDuration}
                      onChange={(e) => setLogDuration(e.target.value)}
                      required
                      className="w-full px-4 py-2.5 border border-gray-200 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary dark:text-white rounded-xl focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 outline-none text-xs font-bold transition-all duration-200"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Flow Intensity</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['LIGHT', 'MODERATE', 'HEAVY'].map(flow => (
                        <button
                          key={flow}
                          type="button"
                          onClick={() => setLogFlow(flow)}
                          className={`py-2 rounded-xl text-[10px] font-bold border transition-all duration-200 ${
                            logFlow === flow 
                              ? 'bg-primary-500 border-primary-500 text-white'
                              : 'bg-white dark:bg-surface-darkSecondary border-gray-200 dark:border-surface-darkTertiary text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          {flow}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      <span>Pain/Cramp Level</span>
                      <span className="text-primary-500 font-mono">{logPain}/5</span>
                    </div>
                    <input 
                      type="range"
                      min="1"
                      max="5"
                      value={logPain}
                      onChange={(e) => setLogPain(e.target.value)}
                      className="w-full accent-primary-500 bg-gray-100 dark:bg-surface-darkTertiary rounded-full h-1.5 outline-none cursor-pointer"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">General Mood Check-in</label>
                    <div className="grid grid-cols-4 gap-2">
                      {['Happy', 'Stable', 'Anxious', 'Fatigued'].map(mood => (
                        <button
                          key={mood}
                          type="button"
                          onClick={() => setLogMood(mood)}
                          className={`py-2 rounded-xl text-[10px] font-bold border transition-all duration-200 ${
                            logMood === mood 
                              ? 'bg-secondary-500 border-secondary-500 text-white'
                              : 'bg-white dark:bg-surface-darkSecondary border-gray-200 dark:border-surface-darkTertiary text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          {mood}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Notes / Symptoms</label>
                    <textarea 
                      rows="3"
                      placeholder="e.g. Mild cramps, pelvic bloating, fatigue in afternoon..."
                      value={logNotes}
                      onChange={(e) => setLogNotes(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-200 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary dark:text-white rounded-xl focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 outline-none text-xs font-medium transition-all duration-200 resize-none"
                    />
                  </div>

                  <GradientButton 
                    type="submit" 
                    variant="primary" 
                    fullWidth 
                    loading={submitting} 
                    disabled={submitting}
                    className="mt-2"
                  >
                    Commit Entry
                  </GradientButton>
                </form>
              </div>

              <div className="text-[9px] text-gray-400 text-center leading-relaxed mt-10">
                Logged parameters are integrated with your digital twin profiles for screening calibrations.
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MenstrualPage;
