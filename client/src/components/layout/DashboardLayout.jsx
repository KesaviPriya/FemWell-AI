import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Home, Clipboard, FileText, BookOpen, User, Bell } from 'lucide-react';
import Navbar from './Navbar.jsx';
import Sidebar from './Sidebar.jsx';
import Footer from './Footer.jsx';
import api from '../../services/api.js';
import { fetchNotificationsSuccess } from '../../store/slices/notificationSlice.js';

export const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { notifications, unreadCount } = useSelector((state) => state.notification);
  const { user } = useSelector((state) => state.auth);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/user/notifications');
      dispatch(fetchNotificationsSuccess(res.data.data));
    } catch (err) {
      console.error('Failed to load notifications:', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      // Poll notifications every 30 seconds
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const closeSidebar = () => setSidebarOpen(false);

  const bottomNavLinks = [
    { to: '/dashboard', label: 'Home', icon: <Home className="w-5 h-5" /> },
    { to: '/assessment', label: 'Assess', icon: <Clipboard className="w-5 h-5" /> },
    { to: '/report/upload', label: 'Reports', icon: <FileText className="w-5 h-5" /> },
    { to: '/journal', label: 'Journal', icon: <BookOpen className="w-5 h-5" /> },
    { to: '/profile', label: 'Profile', icon: <User className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-surface-darkPrimary text-gray-900 dark:text-gray-100 flex flex-col transition-colors duration-200">
      {/* Top Navbar */}
      <Navbar 
        onMenuClick={toggleSidebar} 
        unreadCount={unreadCount} 
        notifications={notifications} 
        onNotificationClick={fetchNotifications}
      />

      <div className="flex flex-1 relative">
        {/* Left Sidebar */}
        <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />

        {/* Main Workspace Area */}
        <main className="flex-1 flex flex-col p-4 md:p-8 overflow-x-hidden pb-24 sm:pb-8">
          <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Footer */}
      <div className="hidden sm:block">
        <Footer />
      </div>

      {/* Bottom Navigation Bar for Mobile (<640px) */}
      <nav className="sm:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-surface-darkSecondary border-t border-gray-100 dark:border-surface-darkTertiary px-4 py-2 flex justify-around items-center z-40 shadow-[0_-4px_10px_rgba(0,0,0,0.05)]">
        {bottomNavLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-1 text-[10px] font-bold transition-all duration-200 ${
                isActive
                  ? 'text-primary-600 dark:text-primary-400'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white'
              }`
            }
          >
            {link.icon}
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default DashboardLayout;
