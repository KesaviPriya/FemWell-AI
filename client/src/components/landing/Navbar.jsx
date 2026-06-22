import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import GradientButton from '../common/GradientButton.jsx';

export const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleNavClick = (sectionId) => {
    setMobileMenuOpen(false);
    // If not on homepage, navigate to homepage first then scroll
    if (window.location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 300);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinks = [
    { label: 'Features', id: 'features' },
    { label: 'Conditions', id: 'conditions' },
    { label: 'Nutrition', id: 'nutrition' },
    { label: 'Fitness', id: 'fitness' },
    { label: 'Blog', id: 'blog', path: '/blog' },
    { label: 'Doctors', id: 'doctors' }
  ];

  return (
    <>
      <nav className="sticky top-0 left-0 right-0 z-40 bg-background/85 dark:bg-surfaceDark-primary/85 backdrop-blur-xl border-b border-primary/10 transition-colors duration-200 select-none">
        <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl font-display font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent tracking-tight">
              FemWell AI
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <button
                key={link.label}
                onClick={() => link.path ? navigate(link.path) : handleNavClick(link.id)}
                className="text-xs font-bold text-gray-600 hover:text-primary dark:text-gray-300 dark:hover:text-primary-light uppercase tracking-wider transition duration-200"
              >
                {link.label}
              </button>
            ))}
          </div>

          {/* Desktop Right Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            <Link to="/login">
              <GradientButton variant="ghost" className="px-5 py-2.5">
                Login
              </GradientButton>
            </Link>
            <Link to="/register">
              <GradientButton variant="primary" className="px-5 py-2.5">
                Get Started Free
              </GradientButton>
            </Link>
          </div>

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white transition"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed top-20 left-0 right-0 z-30 lg:hidden border-b border-primary/10 bg-white/95 dark:bg-surfaceDark-secondary/95 backdrop-blur-xl shadow-lg overflow-hidden select-none"
          >
            <div className="px-6 py-6 flex flex-col gap-5">
              {navLinks.map((link) => (
                <button
                  key={link.label}
                  onClick={() => link.path ? navigate(link.path) : handleNavClick(link.id)}
                  className="text-sm font-bold text-gray-700 hover:text-primary dark:text-gray-200 dark:hover:text-primary-light uppercase tracking-wider text-left py-1"
                >
                  {link.label}
                </button>
              ))}
              <div className="h-px bg-primary/10 my-1" />
              <div className="flex flex-col gap-3">
                <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                  <GradientButton variant="ghost" fullWidth>
                    Login
                  </GradientButton>
                </Link>
                <Link to="/register" onClick={() => setMobileMenuOpen(false)}>
                  <GradientButton variant="primary" fullWidth>
                    Get Started Free
                  </GradientButton>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
