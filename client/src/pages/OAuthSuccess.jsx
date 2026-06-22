import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import Loader from '../components/common/Loader.jsx';

export const OAuthSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { fetchMe } = useAuth();
  const [error, setError] = useState('');

  useEffect(() => {
    const handleAuthSuccess = async () => {
      const token = searchParams.get('token');
      if (token) {
        try {
          // Cache the short-lived access token in session memory
          sessionStorage.setItem('accessToken', token);
          
          // Initialize session and Redux state
          const user = await fetchMe();
          if (user) {
            if (user.role === 'doctor') {
              navigate('/doctor/dashboard', { replace: true });
            } else if (user.role === 'admin') {
              navigate('/admin/dashboard', { replace: true });
            } else {
              navigate('/dashboard', { replace: true });
            }
          } else {
            setError('Failed to retrieve user profile.');
          }
        } catch (err) {
          setError(err.message || 'OAuth authentication failed.');
        }
      } else {
        setError('No authentication token found in URL.');
      }
    };

    handleAuthSuccess();
  }, [searchParams, fetchMe, navigate]);

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-surface-darkPrimary flex flex-col items-center justify-center gap-4 text-center p-6">
        <div className="w-full max-w-sm bg-white dark:bg-surface-darkSecondary border border-red-100 dark:border-red-950/50 rounded-3xl p-6 shadow-sm">
          <h3 className="text-sm font-bold text-red-800 dark:text-red-300">Authentication Failed</h3>
          <p className="text-xs text-red-600 dark:text-red-400 mt-2">{error}</p>
          <button
            onClick={() => navigate('/login')}
            className="w-full mt-4 bg-primary hover:bg-primary-dark text-white font-bold text-xs py-2.5 px-4 rounded-2xl transition"
          >
            Back to Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-surface-darkPrimary flex flex-col items-center justify-center gap-3">
      <Loader size="lg" />
      <span className="text-xs text-gray-400 font-bold uppercase tracking-widest animate-pulse">
        Completing Google Sign In...
      </span>
    </div>
  );
};

export default OAuthSuccess;
