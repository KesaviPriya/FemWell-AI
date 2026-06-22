import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api.js';
import Button from '../components/common/Button.jsx';
import Input from '../components/common/Input.jsx';
import { Lock, CheckCircle2, AlertCircle } from 'lucide-react';

export const ResetPassword = () => {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [err, setErr] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setErr('Passwords do not match.');
      return;
    }

    setLoading(true);
    setErr('');
    setSuccess('');
    try {
      const res = await api.post(`/auth/reset-password/${token}`, { password });
      setSuccess(res.data.message || 'Your password has been reset successfully.');
    } catch (error) {
      setErr(error.response?.data?.message || 'Password reset link is invalid or has expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h2 className="text-xl font-bold text-gray-800 dark:text-white uppercase tracking-wider">
          Reset Password
        </h2>
        <p className="text-xs text-gray-400 mt-1">
          Provide your new password to restore account access.
        </p>
      </div>

      {err && (
        <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-950/50 rounded-2xl text-xs text-red-600 dark:text-red-400 font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{err}</span>
        </div>
      )}

      {success ? (
        <div className="flex flex-col items-center gap-3 p-6 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-950/50 rounded-3xl text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-300">Password Reset!</h3>
          <p className="text-xs text-emerald-700 dark:text-emerald-400 leading-relaxed">
            {success}
          </p>
          <Link to="/login" className="w-full mt-4">
            <Button variant="primary" className="w-full">Sign In Now</Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="New Password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Input
            label="Confirm New Password"
            type="password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <Button
            type="submit"
            variant="primary"
            loading={loading}
            disabled={loading}
            className="w-full mt-4"
          >
            Update Password
          </Button>
        </form>
      )}
    </div>
  );
};

export default ResetPassword;
