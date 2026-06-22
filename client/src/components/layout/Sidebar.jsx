import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { 
  Home, Clipboard, FileText, BookOpen, Book, User, Settings, ShieldAlert, Activity, Heart, Calendar,
  Apple, Dumbbell, MessageSquare
} from 'lucide-react';

export const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  
  if (!user) return null;

  const userLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: <Home className="w-4 h-4" /> },
    { to: '/assessment', label: 'Start Screening', icon: <Clipboard className="w-4 h-4" /> },
    { to: '/report/upload', label: 'Upload Lab Report', icon: <FileText className="w-4 h-4" /> },
    { to: '/menstrual', label: 'Menstrual Tracker', icon: <Calendar className="w-4 h-4" /> },
    { to: '/nutrition', label: 'Nutrition Tracker', icon: <Apple className="w-4 h-4" /> },
    { to: '/fitness', label: 'Fitness Tracker', icon: <Dumbbell className="w-4 h-4" /> },
    { to: '/chatbot', label: 'AI Assistant', icon: <MessageSquare className="w-4 h-4" /> },
    { to: '/journal', label: 'Health Journal', icon: <BookOpen className="w-4 h-4" /> },
    { to: '/passport', label: 'Health Passport', icon: <Heart className="w-4 h-4" /> },
    { to: '/learn', label: 'Learning Center', icon: <Book className="w-4 h-4" /> }
  ];

  const doctorLinks = [
    { to: '/doctor/dashboard', label: 'Clinician Panel', icon: <User className="w-4 h-4" /> }
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Admin Panel', icon: <ShieldAlert className="w-4 h-4" /> }
  ];

  const navLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all duration-200 ${
      isActive
        ? 'bg-primary-50 text-primary-600 dark:bg-primary-950/20 dark:text-primary-400'
        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-surface-darkTertiary dark:hover:text-white'
    }`;

  return (
    <>
      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-surface-darkSecondary border-r border-gray-100 dark:border-surface-darkTertiary flex flex-col transition-transform duration-300 lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header Branding */}
        <div className="h-16 flex items-center px-6 border-b border-gray-100 dark:border-surface-darkTertiary justify-between">
          <span className="text-sm font-bold uppercase tracking-widest text-primary-600 dark:text-primary-400">
            FemWell Portal
          </span>
          <button onClick={onClose} className="lg:hidden text-gray-400 hover:text-gray-600 dark:hover:text-white text-xs">
            ✕
          </button>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 px-4 py-6 flex flex-col gap-1 overflow-y-auto">
          <span className="text-[10px] font-bold text-gray-400 px-4 mb-2 uppercase tracking-widest">
            Patient Hub
          </span>
          {userLinks.map((link) => (
            <NavLink key={link.to} to={link.to} onClick={onClose} className={navLinkClass}>
              {link.icon}
              {link.label}
            </NavLink>
          ))}

          {/* Conditional Doctor Section */}
          {user.role === 'doctor' && (
            <div className="mt-6">
              <span className="text-[10px] font-bold text-gray-400 px-4 mb-2 uppercase tracking-widest">
                Clinician Actions
              </span>
              {doctorLinks.map((link) => (
                <NavLink key={link.to} to={link.to} onClick={onClose} className={navLinkClass}>
                  {link.icon}
                  {link.label}
                </NavLink>
              ))}
            </div>
          )}

          {/* Conditional Admin Section */}
          {user.role === 'admin' && (
            <div className="mt-6">
              <span className="text-[10px] font-bold text-gray-400 px-4 mb-2 uppercase tracking-widest">
                Platform Admin
              </span>
              {adminLinks.map((link) => (
                <NavLink key={link.to} to={link.to} onClick={onClose} className={navLinkClass}>
                  {link.icon}
                  {link.label}
                </NavLink>
              ))}
            </div>
          )}
        </nav>

        {/* Settings Footer */}
        <div className="p-4 border-t border-gray-100 dark:border-surface-darkTertiary flex flex-col gap-1">
          <NavLink to="/settings" onClick={onClose} className={navLinkClass}>
            <Settings className="w-4 h-4" />
            Settings
          </NavLink>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
