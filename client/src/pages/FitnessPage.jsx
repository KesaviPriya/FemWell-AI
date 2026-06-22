import React, { useState, useEffect } from 'react';
import api from '../services/api.js';
import GlassCard from '../components/common/GlassCard.jsx';
import GradientButton from '../components/common/GradientButton.jsx';
import SectionHeader from '../components/common/SectionHeader.jsx';
import Loader from '../components/common/Loader.jsx';
import { 
  Dumbbell, Flame, Clock, Heart, Award, CheckCircle2, ChevronRight, Activity, PlusCircle, Check, HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Local Assets
import butterflyPose from '../assets/images/fitness/butterfly_pose.png';
import bridgePose from '../assets/images/fitness/bridge_pose.png';
import childPose from '../assets/images/fitness/child_pose.png';
import legsUpWall from '../assets/images/fitness/legs_up_wall.png';
import catCowPose from '../assets/images/fitness/cat_cow_pose.png';


export const FitnessPage = () => {
  const [loading, setLoading] = useState(true);
  const [plan, setPlan] = useState(null);
  const [history, setHistory] = useState([]);
  const [heatmap, setHeatmap] = useState([]);
  const [activeDay, setActiveDay] = useState('Monday');

  // Activity Log State
  const [logType, setLogType] = useState('yoga');
  const [logMins, setLogMins] = useState(30);
  const [logNotes, setLogNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // MET coefficients mapping for live calorie calculation
  const CALORIE_MET_MAP = {
    yoga: 4.0,
    walking: 4.5,
    cycling: 7.0,
    swimming: 8.0,
    strength: 5.5,
    general: 5.0
  };

  const fetchFitnessData = async () => {
    try {
      const planRes = await api.get('/fitness/plan');
      setPlan(planRes.data.data);

      const historyRes = await api.get('/fitness/activity/history?limit=5');
      setHistory(historyRes.data.data || []);

      const heatmapRes = await api.get('/fitness/activity/heatmap?days=30');
      setHeatmap(heatmapRes.data.data || []);
    } catch (err) {
      console.error('[FitnessPage] Error loading logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFitnessData();
    // Get current day of week to highlight by default
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDayName = days[new Date().getDay()];
    setActiveDay(currentDayName);
  }, []);

  const handleToggleExercise = async (exerciseName) => {
    try {
      const res = await api.post('/fitness/workout/toggle', {
        day: activeDay,
        exerciseName
      });
      setPlan(res.data.data);
    } catch (err) {
      console.error('[FitnessPage] Error toggling exercise:', err);
    }
  };

  const handleLogActivity = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const cal = Math.round(Number(logMins) * CALORIE_MET_MAP[logType]);
      await api.post('/fitness/activity', {
        activityType: logType,
        durationMinutes: Number(logMins),
        caloriesBurned: cal,
        notes: logNotes
      });
      setLogNotes('');
      await fetchFitnessData();
    } catch (err) {
      console.error('[FitnessPage] Error logging activity:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const activeDayWorkout = plan?.schedule.find(
    (s) => s.day.toLowerCase() === activeDay.toLowerCase()
  );

  // Completed percentage calculations
  const totalExercises = activeDayWorkout?.exercises.length || 0;
  const completedExercises = activeDayWorkout?.exercises.filter(e => e.isComplete).length || 0;
  const completedRatio = totalExercises > 0 ? completedExercises / totalExercises : 0;

  // Custom Yoga Pose Database
  const yogaPoses = [
    { sanskrit: 'Baddha Konasana', english: 'Butterfly Pose', benefit: 'Stimulates ovaries, increases pelvic circulation, reduces cortisol.', img: butterflyPose },
    { sanskrit: 'Setu Bandhasana', english: 'Bridge Pose', benefit: 'Regulates thyroid gland metabolism, stretches abdominal organs.', img: bridgePose },
    { sanskrit: 'Viparita Karani', english: 'Legs Up the Wall', benefit: 'Soothes adrenal glands, improves lymphatic drainage, relieves cramps.', img: legsUpWall },
    { sanskrit: 'Balasana', english: 'Child\'s Pose', benefit: 'Calms nervous system, relieves back discomfort, lowers pulse surges.', img: childPose },
    { sanskrit: 'Supta Baddha Konasana', english: 'Reclined Bound Angle', benefit: 'Deep pelvic floor recovery, releases menstrual cramps, counters anxiety.', img: 'https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?w=400&q=70&fit=crop' },
    { sanskrit: 'Marjaryasana Bitilasana', english: 'Cat-Cow Flow', benefit: 'Improves spinal flexibility, massages reproductive organs, eases pain.', img: catCowPose }
  ];

  // MET live preview calculation
  const liveCalEstimated = Math.round(logMins * CALORIE_MET_MAP[logType]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader size="lg" />
        <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Constructing Movement Schedules...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Yoga Photography Header Banner */}
      <div className="relative h-44 rounded-3xl overflow-hidden shadow-lg flex items-center p-8 text-white">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=1200&q=80&fit=crop" 
            alt="Yoga class banner" 
            className="w-full h-full object-cover object-center scale-102 filter brightness-[0.65]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary-900/85 via-secondary-900/40 to-transparent" />
        </div>
        <div className="relative z-10 max-w-md">
          <span className="text-[9px] font-bold uppercase tracking-widest bg-accent-500/35 border border-accent-400/25 px-2.5 py-1 rounded-full backdrop-blur-sm">
            Endocrine Balance Fitness
          </span>
          <h2 className="text-2xl md:text-3xl font-display font-extrabold mt-3 leading-tight">
            Restorative Movement & Yoga
          </h2>
          <p className="text-[11px] text-gray-200 mt-2 font-medium">
            Schedule low-impact exercises, monitor activity, and reference hormone-balancing yogic postures.
          </p>
        </div>
      </div>

      <SectionHeader 
        eyebrow="Adaptive Fitness Portal"
        title="Movement Schedules & Pose Guides"
        subtitle="Manage custom routines, check off daily active sets, and log physical workouts."
      />

      {/* 7-Day Weekly Schedule Grid */}
      <div className="flex flex-col gap-3">
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
          Weekly Rotation
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {plan?.schedule.map((sch) => {
            const isActive = sch.day.toLowerCase() === activeDay.toLowerCase();
            const total = sch.exercises.length;
            const completed = sch.exercises.filter(e => e.isComplete).length;
            const isDone = total > 0 && completed === total;

            return (
              <button
                key={sch.day}
                onClick={() => setActiveDay(sch.day)}
                className={`p-4 rounded-2xl border transition-all duration-200 flex flex-col items-center justify-between gap-1.5 shadow-sm text-center ${
                  isActive
                    ? 'bg-secondary-500 border-secondary-500 text-white shadow-secondary-500/10'
                    : 'bg-white dark:bg-surface-darkSecondary border-gray-100 dark:border-surface-darkTertiary text-gray-700 dark:text-gray-300 hover:border-secondary-400'
                }`}
              >
                <span className="text-[10px] font-bold uppercase tracking-widest">{sch.day.slice(0, 3)}</span>
                
                {sch.durationMinutes > 0 ? (
                  <div className="flex flex-col items-center">
                    <span className="text-sm font-extrabold font-mono leading-tight">{sch.durationMinutes}</span>
                    <span className="text-[8px] text-gray-400 font-bold uppercase tracking-widest">mins</span>
                  </div>
                ) : (
                  <span className="text-[9px] text-gray-400 font-bold uppercase tracking-widest py-1">Rest</span>
                )}

                {total > 0 && (
                  <div className="flex items-center gap-1 mt-1">
                    {isDone ? (
                      <CheckCircle2 className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-accent-500'}`} />
                    ) : (
                      <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded-full ${
                        isActive ? 'bg-secondary-650 text-white' : 'bg-gray-100 dark:bg-surface-darkTertiary text-gray-400'
                      }`}>
                        {completed}/{total}
                      </span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Featured Workout Card & Activity logger splits */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Featured Workout Details */}
        <GlassCard className="lg:col-span-2 p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-100 dark:border-surface-darkTertiary pb-4 mb-5">
              <div>
                <span className="text-[10px] font-bold text-secondary-500 dark:text-secondary-400 uppercase tracking-widest">
                  Featured Daily Routine ({activeDay})
                </span>
                <h3 className="text-base font-bold text-gray-800 dark:text-white leading-snug mt-1">
                  {activeDayWorkout?.workoutName || 'Rest & Adrenal Recovery'}
                </h3>
              </div>

              {activeDayWorkout && activeDayWorkout.durationMinutes > 0 && (
                <div className="flex items-center gap-4 text-xs font-bold text-gray-500 dark:text-gray-400">
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-secondary-500" /> {activeDayWorkout.durationMinutes} mins</span>
                  <span className="flex items-center gap-1"><Dumbbell className="w-4 h-4 text-primary-500" /> {activeDayWorkout.difficulty}</span>
                </div>
              )}
            </div>

            {/* Exercise List */}
            {activeDayWorkout && activeDayWorkout.exercises.length > 0 ? (
              <div className="flex flex-col gap-3.5">
                {activeDayWorkout.exercises.map((ex, idx) => (
                  <div 
                    key={idx}
                    className="flex items-center justify-between p-3.5 bg-white/40 dark:bg-surface-darkSecondary/40 border border-gray-100 dark:border-surface-darkTertiary rounded-2xl transition-all duration-200"
                  >
                    <div className="flex items-center gap-3.5">
                      <button
                        onClick={() => handleToggleExercise(ex.name)}
                        className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all duration-200 ${
                          ex.isComplete
                            ? 'bg-accent-500 border-accent-500 text-white'
                            : 'bg-transparent border-gray-300 dark:border-surface-darkTertiary hover:border-accent-400'
                        }`}
                      >
                        {ex.isComplete && <Check className="w-3.5 h-3.5" />}
                      </button>
                      <div>
                        <h4 className={`text-xs font-bold ${ex.isComplete ? 'line-through text-gray-400 dark:text-gray-500' : 'text-gray-700 dark:text-white'}`}>
                          {ex.name}
                        </h4>
                        <span className="text-[10px] text-gray-400 font-mono mt-0.5 block">{ex.setsReps}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Heart className="w-10 h-10 text-primary-500 animate-pulse" />
                <h4 className="text-xs font-bold text-gray-800 dark:text-white uppercase tracking-wider mt-4">Rest & Recovery Day</h4>
                <p className="text-[11px] text-gray-400 max-w-xs mt-1.5 leading-relaxed">
                  Focus on deep diaphragmatic breathing, light stretching, and letting your endocrine system recover from stress signals.
                </p>
              </div>
            )}
          </div>

          {/* SVG Progress Ring at bottom */}
          {activeDayWorkout && activeDayWorkout.exercises.length > 0 && (
            <div className="mt-8 pt-4 border-t border-gray-100 dark:border-surface-darkTertiary flex items-center justify-between">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Daily Completion
              </span>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono font-extrabold text-gray-700 dark:text-gray-200">
                  {Math.round(completedRatio * 100)}% Done
                </span>
                
                <svg className="w-10 h-10 transform -rotate-90">
                  <circle cx="20" cy="20" r="16" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-gray-100 dark:text-surface-darkTertiary" />
                  <circle 
                    cx="20" 
                    cy="20" 
                    r="16" 
                    stroke="#7ED6A7" 
                    strokeWidth="4" 
                    fill="transparent" 
                    strokeDasharray={100.5} 
                    strokeDashoffset={100.5 * (1 - completedRatio)} 
                    className="transition-all duration-700 ease-out"
                  />
                </svg>
              </div>
            </div>
          )}

        </GlassCard>

        {/* Right Column: Activity log & heatmaps */}
        <div className="flex flex-col gap-6">
          <GlassCard variant="rose" className="p-6">
            <h3 className="text-xs font-bold text-primary-600 dark:text-primary-300 uppercase tracking-widest border-b border-primary-200/50 pb-3 mb-4 flex items-center gap-1.5">
              <PlusCircle className="w-4.5 h-4.5" />
              Log Wellness Activity
            </h3>

            <form onSubmit={handleLogActivity} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Activity Type</label>
                <select 
                  value={logType}
                  onChange={(e) => setLogType(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary dark:text-white rounded-xl focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 outline-none text-xs font-bold transition-all duration-200"
                >
                  <option value="yoga">Yoga stretch flow</option>
                  <option value="walking">Cardio Walk</option>
                  <option value="cycling">Stationary Cycling</option>
                  <option value="swimming">Pool Lap Swimming</option>
                  <option value="strength">Resistance Training</option>
                  <option value="general">General Workout</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <span>Duration</span>
                  <span className="text-primary-500 font-mono font-extrabold">{logMins} mins</span>
                </div>
                <input 
                  type="range"
                  min="5"
                  max="120"
                  step="5"
                  value={logMins}
                  onChange={(e) => setLogMins(e.target.value)}
                  className="w-full accent-primary-500 bg-gray-100 dark:bg-surface-darkTertiary rounded-full h-1.5 outline-none cursor-pointer"
                />
              </div>

              <div className="bg-white/40 dark:bg-surface-darkSecondary/40 p-3 rounded-2xl border border-white/20 flex items-center justify-between">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Calorie Estimate</span>
                <span className="text-sm font-extrabold text-primary-600 dark:text-primary-400 font-mono">{liveCalEstimated} kcal</span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Notes</label>
                <input 
                  type="text"
                  placeholder="e.g. Completed follicular alignment stretches."
                  value={logNotes}
                  onChange={(e) => setLogNotes(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-200 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary dark:text-white rounded-xl focus:border-primary-500 focus:ring-1 focus:ring-primary-500/20 outline-none text-xs font-medium transition-all duration-200"
                />
              </div>

              <GradientButton 
                type="submit" 
                variant="primary" 
                fullWidth
                loading={submitting}
                disabled={submitting}
              >
                Log Active Set
              </GradientButton>
            </form>
          </GlassCard>

          {/* Activity History list */}
          <GlassCard className="p-6">
            <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <Activity className="w-4.5 h-4.5 text-primary-500" />
              Recent Activity Logs
            </h3>
            
            <div className="flex flex-col gap-3">
              {history.length > 0 ? (
                history.map((log) => (
                  <div key={log._id} className="flex items-center justify-between border-b border-gray-100 dark:border-surface-darkTertiary pb-2 last:border-0 last:pb-0 text-xs">
                    <div>
                      <span className="font-bold text-gray-700 dark:text-gray-200 capitalize">{log.activityType}</span>
                      <p className="text-[9px] text-gray-400 mt-0.5">{log.notes || 'No notes'}</p>
                    </div>
                    <div className="text-right">
                      <span className="font-extrabold text-gray-700 dark:text-gray-200 font-mono">{log.durationMinutes} mins</span>
                      <p className="text-[9px] font-bold text-primary-500 font-mono mt-0.5">{log.caloriesBurned} kcal</p>
                    </div>
                  </div>
                ))
              ) : (
                <span className="text-[10px] text-gray-400 py-2 text-center">No logged sets this week.</span>
              )}
            </div>
          </GlassCard>
        </div>
      </div>

      {/* 6-Pose Custom Yoga Pose Grid */}
      <GlassCard className="p-6">
        <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-6 flex items-center gap-2">
          <Heart className="w-4.5 h-4.5 text-primary-500 animate-pulse" />
          Yogic Asana Guide for Hormonal Health
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {yogaPoses.map((pose, idx) => (
            <div 
              key={idx} 
              className="bg-white/40 dark:bg-surface-darkSecondary/40 border border-gray-100 dark:border-surface-darkTertiary p-3 rounded-2xl flex gap-4 items-center"
            >
              <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-gray-100 dark:border-surface-darkTertiary">
                <img src={pose.img} alt={pose.english} className="w-full h-full object-cover object-center" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[9px] font-bold text-secondary-500 dark:text-secondary-400 uppercase tracking-widest">{pose.sanskrit}</span>
                <h4 className="text-xs font-bold text-gray-800 dark:text-white truncate mt-0.5">{pose.english}</h4>
                <p className="text-[10px] text-gray-400 leading-tight mt-1">{pose.benefit}</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Heatmap Section */}
      <GlassCard className="p-6">
        <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 uppercase tracking-wider mb-4 flex items-center gap-1.5">
          <Activity className="w-4.5 h-4.5 text-primary-500" />
          30-Day Activity Heatmap (Active Minutes)
        </h3>

        <div className="flex flex-wrap gap-1 md:gap-1.5 justify-center py-4 bg-gray-50/50 dark:bg-surface-darkSecondary/30 rounded-2xl border border-gray-100 dark:border-surface-darkTertiary/50">
          {Array.from({ length: 30 }).map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (29 - i));
            const dateStr = d.toISOString().split('T')[0];
            const match = heatmap.find(h => h.date === dateStr);
            const duration = match ? match.duration : 0;
            
            // Heatmap color based on duration minutes
            let colorClass = 'bg-gray-100 dark:bg-surface-darkTertiary/50';
            if (duration > 0 && duration <= 15) {
              colorClass = 'bg-accent-100 text-accent-700';
            } else if (duration > 15 && duration <= 30) {
              colorClass = 'bg-accent-300 text-accent-800';
            } else if (duration > 30) {
              colorClass = 'bg-accent-500 text-white';
            }

            return (
              <div
                key={i}
                className={`w-7 h-7 md:w-8 md:h-8 rounded-lg flex items-center justify-center text-[10px] font-bold font-mono transition-all duration-200 ${colorClass}`}
                title={`${dateStr}: ${duration} mins`}
              >
                {d.getDate()}
              </div>
            );
          })}
        </div>

        <div className="flex justify-center gap-4 text-[10px] font-bold text-gray-400 uppercase tracking-wider mt-4">
          <div className="flex items-center gap-1"><div className="w-3 h-3 bg-gray-150 dark:bg-surface-darkTertiary rounded" /> <span>Inactive</span></div>
          <div className="flex items-center gap-1"><div className="w-3 h-3 bg-accent-100 rounded" /> <span>1-15 min</span></div>
          <div className="flex items-center gap-1"><div className="w-3 h-3 bg-accent-300 rounded" /> <span>16-30 min</span></div>
          <div className="flex items-center gap-1"><div className="w-3 h-3 bg-accent-500 rounded" /> <span>30+ min</span></div>
        </div>
      </GlassCard>
    </div>
  );
};

export default FitnessPage;
