import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useTheme } from '../../context/ThemeContext.jsx';
import { Bell, Sun, Moon, LogOut, User as UserIcon, Menu } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import api from '../../services/api.js';

export const Navbar = ({ onMenuClick, unreadCount = 0, notifications = [], onNotificationClick }) => {
  const { user, logoutUser } = useAuth();
  const { theme, toggleTheme } = useTheme();
  
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const markAllRead = async () => {
    try {
      await api.put('/user/notifications/read-all');
      if (onNotificationClick) onNotificationClick();
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white dark:bg-surface-darkSecondary border-b border-gray-100 dark:border-surface-darkTertiary h-16 flex items-center justify-between px-6 shadow-sm">
      {/* Menu / Brand */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="lg:hidden p-1 text-gray-500 hover:text-gray-700 dark:hover:text-white rounded-lg transition"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Link to="/" className="flex items-center gap-2">
          <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
            FemWell AI
          </span>
        </Link>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-4">
        {/* Dark Mode toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white rounded-xl hover:bg-gray-50 dark:hover:bg-surface-darkTertiary transition"
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>

        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowUserMenu(false);
            }}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white rounded-xl hover:bg-gray-50 dark:hover:bg-surface-darkTertiary transition relative"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 bg-red-500 text-white text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-surface-darkSecondary border border-gray-100 dark:border-surface-darkTertiary rounded-2xl shadow-xl py-3 z-50">
              <div className="flex items-center justify-between px-4 pb-2 border-b border-gray-500/10">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-[10px] font-bold text-primary-600 hover:text-primary-700 dark:text-primary-400"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto mt-2">
                {notifications.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-4">No notifications yet.</p>
                ) : (
                  notifications.slice(0, 5).map((n) => (
                    <div
                      key={n._id}
                      className={`px-4 py-2 border-b border-gray-500/5 last:border-0 hover:bg-gray-50 dark:hover:bg-surface-darkTertiary transition text-xs ${
                        !n.read ? 'font-semibold' : 'text-gray-500'
                      }`}
                    >
                      {n.message}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User profile dropdown */}
        {user && (
          <div className="relative">
            <button
              onClick={() => {
                setShowUserMenu(!showUserMenu);
                setShowNotifications(false);
              }}
              className="flex items-center gap-2 focus:outline-none"
            >
              <Avatar src={user.avatar} name={user.name} size="sm" />
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-surface-darkSecondary border border-gray-100 dark:border-surface-darkTertiary rounded-2xl shadow-xl py-2 z-50">
                <div className="px-4 py-2 border-b border-gray-500/10 mb-1">
                  <p className="text-xs font-bold truncate text-gray-900 dark:text-white">{user.name}</p>
                  <p className="text-[10px] text-gray-400 truncate mt-0.5">{user.email}</p>
                </div>
                <Link
                  to="/profile"
                  onClick={() => setShowUserMenu(false)}
                  className="flex items-center gap-2 px-4 py-2 text-xs text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-surface-darkTertiary transition"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  My Profile
                </Link>
                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    logoutUser();
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition text-left"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
