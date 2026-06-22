import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const SplashScreen = ({ onComplete }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has already seen the splash screen in this session
    const hasSeen = sessionStorage.getItem('femwell_splash_seen');
    if (hasSeen) {
      if (onComplete) onComplete();
      return;
    }

    setIsVisible(true);

    const timer = setTimeout(() => {
      setIsVisible(false);
      sessionStorage.setItem('femwell_splash_seen', 'true');
      if (onComplete) {
        // Delay slightly after fade-out starts
        setTimeout(onComplete, 400);
      }
    }, 1500); // Fades out after 1.5 seconds

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          className="fixed inset-0 z-[9999] bg-[#FFF8FB] dark:bg-[#0F0712] flex flex-col items-center justify-center select-none"
        >
          <div className="flex flex-col items-center gap-4">
            {/* Animated Logo Symbol */}
            <motion.div
              initial={{ scale: 0.5, rotate: -25, opacity: 0 }}
              animate={{
                scale: [0.5, 1.1, 1],
                rotate: [ -25, 15, 0 ],
                opacity: 1
              }}
              transition={{
                duration: 0.8,
                ease: [0.34, 1.56, 0.64, 1]
              }}
              className="w-24 h-24 rounded-full bg-gradient-hero flex items-center justify-center text-white shadow-glow-primary"
            >
              <span className="text-5xl">🌸</span>
            </motion.div>

            {/* Brand Title */}
            <motion.h1
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="text-3xl font-display font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mt-2"
            >
              FemWell AI
            </motion.h1>

            {/* Subtext */}
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              transition={{ delay: 0.6, duration: 0.4 }}
              className="text-[10px] uppercase tracking-widest font-sans font-bold text-gray-500 dark:text-gray-400"
            >
              Preventive Medicine Platform
            </motion.span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SplashScreen;
