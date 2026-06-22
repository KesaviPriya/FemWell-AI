import { useDispatch, useSelector } from 'react-redux';
import {
  loginStart,
  loginSuccess,
  loginFailure,
  logoutAction
} from '../store/slices/authSlice.js';
import api from '../services/api.js';

/**
 * Hook providing login, registration, logout, and current session actions.
 */
export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, isAuthenticated, loading, error } = useSelector((state) => state.auth);

  /**
   * Log in user with credentials.
   */
  const loginUser = async (email, password) => {
    dispatch(loginStart());
    try {
      const res = await api.post('/auth/login', { email, password });
      const { accessToken, user: userData } = res.data.data;
      
      // Cache the short-lived access token in session memory
      sessionStorage.setItem('accessToken', accessToken);
      dispatch(loginSuccess(userData));
      return userData;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Invalid email or password.';
      dispatch(loginFailure(errMsg));
      throw new Error(errMsg);
    }
  };

  /**
   * Register a new user profile.
   */
  const registerUser = async (name, email, password, role) => {
    dispatch(loginStart());
    try {
      const res = await api.post('/auth/register', { name, email, password, role });
      dispatch(loginFailure(null)); // Clear loading state
      return res.data;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Registration failed.';
      dispatch(loginFailure(errMsg));
      throw new Error(errMsg);
    }
  };

  /**
   * Terminate user session.
   */
  const logoutUser = async () => {
    try {
      await api.post('/auth/logout');
    } catch (err) {
      console.error('[useAuth] Server-side logout error:', err.message);
    } finally {
      sessionStorage.removeItem('accessToken');
      localStorage.removeItem('accessToken');
      dispatch(logoutAction());
    }
  };

  /**
   * Fetch details of currently logged-in user.
   */
  const fetchMe = async () => {
    const token = sessionStorage.getItem('accessToken') || localStorage.getItem('accessToken');
    if (!token) return null;

    dispatch(loginStart());
    try {
      const res = await api.get('/auth/me');
      dispatch(loginSuccess(res.data.data));
      return res.data.data;
    } catch (err) {
      dispatch(loginFailure(null));
      throw err;
    }
  };

  return {
    user,
    isAuthenticated,
    loading,
    error,
    loginUser,
    registerUser,
    logoutUser,
    fetchMe
  };
};

export default useAuth;
