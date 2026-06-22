import React from 'react';
import { Link } from 'react-router-dom';
import GradientButton from '../components/common/GradientButton.jsx';
import { Compass, Home } from 'lucide-react';
import { motion } from 'framer-motion';

export const NotFound = () => {
  return (
    <div className="min-h-screen bg-background dark:bg-surface-darkPrimary flex flex-col items-center justify-center p-6 text-center transition-colors duration-200">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="max-w-md w-full bg-white/40 dark:bg-surface-darkSecondary/40 backdrop-blur-xl border border-gray-150 dark:border-surface-darkTertiary shadow-xl rounded-3xl p-8 flex flex-col items-center"
      >
        <div className="p-4 bg-primary-50 dark:bg-primary-950/20 text-primary-500 rounded-3xl mb-5 animate-bounce">
          <Compass className="w-10 h-10" />
        </div>

        <h1 className="text-5xl font-extrabold font-mono text-primary-500 leading-none">
          404
        </h1>
        
        <h2 className="text-base font-bold text-gray-800 dark:text-white uppercase tracking-wider mt-4">
          Route Out of Range
        </h2>
        
        <p className="text-xs text-gray-400 mt-2.5 leading-relaxed">
          The page directory you are attempting to query does not exist or has been relocated to different paths.
        </p>

        <Link to="/dashboard" className="w-full mt-8">
          <GradientButton 
            variant="primary" 
            fullWidth 
            icon={<Home className="w-4 h-4" />}
          >
            Return to Dashboard
          </GradientButton>
        </Link>
      </motion.div>
    </div>
  );
};

export default NotFound;
