import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, PhoneCall } from 'lucide-react';

export const EmergencyAlertBanner = ({ trigger = false, message = '', severity = 'critical' }) => {
  if (!trigger) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`p-6 rounded-3xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg select-none ${
        severity === 'critical'
          ? 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900/30 text-red-800 dark:text-red-300'
          : 'bg-orange-50 dark:bg-orange-950/20 border-orange-200 dark:border-orange-900/30 text-orange-800 dark:text-orange-300'
      }`}
    >
      <div className="flex items-start gap-4">
        <div className={`p-3 rounded-2xl shrink-0 ${
          severity === 'critical' 
            ? 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400' 
            : 'bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400'
        }`}>
          <AlertTriangle className="w-6 h-6 animate-pulse" />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-xs font-black uppercase tracking-widest text-red-600 dark:text-red-400">
            {severity === 'critical' ? 'CRITICAL SAFETY ALERT' : 'MODERATE CLINICAL WARNING'}
          </span>
          <p className="text-xs font-bold leading-relaxed">
            {message || 'High severity symptom combination detected. Clinical attention is recommended.'}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 w-full md:w-auto">
        <a
          href="tel:911"
          className={`flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-black shadow-sm transition-all duration-300 border w-full md:w-auto ${
            severity === 'critical'
              ? 'bg-red-600 hover:bg-red-700 text-white border-transparent hover:shadow-red-500/20 hover:scale-[1.02]'
              : 'bg-orange-600 hover:bg-orange-700 text-white border-transparent hover:shadow-orange-500/20 hover:scale-[1.02]'
          }`}
        >
          <PhoneCall className="w-3.5 h-3.5" />
          Seek Emergency Care
        </a>
      </div>
    </motion.div>
  );
};

export default EmergencyAlertBanner;
