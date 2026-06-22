import React from 'react';
import { Link } from 'react-router-dom';
import Disclaimer from '../common/Disclaimer.jsx';

export const Footer = () => {
  return (
    <footer className="bg-background dark:bg-surfaceDark-secondary border-t border-primary/10 pt-16 pb-8 px-6 transition-colors duration-200 select-none">
      <div className="max-w-7xl mx-auto flex flex-col gap-10">
        
        {/* Top Grid links and brand */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 text-left">
          {/* Brand block (5 cols) */}
          <div className="md:col-span-5 flex flex-col items-start gap-4">
            <span className="text-xl font-display font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              FemWell AI
            </span>
            <p className="text-xs text-text-muted dark:text-gray-400 font-medium leading-relaxed max-w-sm">
              An advanced preventative healthcare platform evaluating hormonal, reproductive, and thyroid wellness for women. Dedicated to early screening and clinical accessibility.
            </p>
          </div>

          {/* Links 1 (3 cols) */}
          <div className="md:col-span-3 flex flex-col items-start gap-3 text-xs">
            <h4 className="font-bold text-text dark:text-white uppercase tracking-wider mb-1">
              Resources
            </h4>
            <Link to="/learn" className="text-text-muted hover:text-primary dark:text-gray-400 dark:hover:text-primary-light font-medium transition">
              Learning Center FAQ
            </Link>
            <Link to="/blog" className="text-text-muted hover:text-primary dark:text-gray-400 dark:hover:text-primary-light font-medium transition">
              Magazine Blog
            </Link>
            <Link to="/assessment" className="text-text-muted hover:text-primary dark:text-gray-400 dark:hover:text-primary-light font-medium transition">
              Risk Assessors
            </Link>
          </div>

          {/* Links 2 (4 cols) */}
          <div className="md:col-span-4 flex flex-col items-start gap-3 text-xs">
            <h4 className="font-bold text-text dark:text-white uppercase tracking-wider mb-1">
              Legal & Privacy
            </h4>
            <span className="text-text-muted font-medium">HIPAA Privacy Protocols</span>
            <span className="text-text-muted font-medium">Terms of Service</span>
            <span className="text-text-muted font-medium">Data Encryption Policy</span>
          </div>
        </div>

        {/* Disclaimer Section */}
        <div className="border-t border-primary/5 pt-8">
          <Disclaimer />
        </div>

        {/* Bottom copyright */}
        <div className="border-t border-primary/5 pt-6 text-center text-[10px] text-gray-400 font-medium">
          &copy; {new Date().getFullYear()} FemWell AI. Built as a Capstone Preventive Medicine Platform.
        </div>

      </div>
    </footer>
  );
};

export default Footer;
