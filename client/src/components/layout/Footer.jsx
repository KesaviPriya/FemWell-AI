import React from 'react';
import Disclaimer from '../common/Disclaimer.jsx';

export const Footer = () => {
  return (
    <footer className="bg-white dark:bg-surface-darkSecondary border-t border-gray-100 dark:border-surface-darkTertiary py-8 px-6 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col gap-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <span className="text-sm font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
              FemWell AI
            </span>
            <p className="text-xs text-gray-400 mt-1">
              Preventive Screening & Risk Assessment Platform for Women's Hormonal Health.
            </p>
          </div>
          <div className="flex gap-6 text-xs text-gray-500 dark:text-gray-400">
            <a href="#privacy" className="hover:text-primary-600 dark:hover:text-primary-400 transition">Privacy Policy</a>
            <a href="#terms" className="hover:text-primary-600 dark:hover:text-primary-400 transition">Terms of Service</a>
            <a href="#contact" className="hover:text-primary-600 dark:hover:text-primary-400 transition">Contact Support</a>
          </div>
        </div>

        <Disclaimer />

        <div className="border-t border-gray-50 dark:border-surface-darkTertiary pt-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-[10px] text-gray-400">
          <span>&copy; {new Date().getFullYear()} FemWell AI. All rights reserved.</span>
          <span>Capstone Project for B.Tech CSE / Preventive Health Screening.</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
