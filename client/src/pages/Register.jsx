import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import GradientButton from '../components/common/GradientButton.jsx';
import Input from '../components/common/Input.jsx';
import Select from '../components/common/Select.jsx';
import { CheckCircle2, Lock, UserPlus, ShieldAlert, Mail, User } from 'lucide-react';
import { motion } from 'framer-motion';

export const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('user'); // user maps to patient in database
  const [err, setErr] = useState('');
  const [success, setSuccess] = useState('');
  const { registerUser, loading } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setErr('');
    setSuccess('');
    try {
      const res = await registerUser(name, email, password, role);
      setSuccess(res.message || 'Registration successful! Please verify your account.');
    } catch (error) {
      setErr(error.message);
    }
  };

  const handleGoogleLogin = () => {
    const serverUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    window.location.href = `${serverUrl}/api/v1/auth/google`;
  };

  const getPasswordStrength = (pass) => {
    if (!pass) return { score: 0, label: 'No Password', colorClass: 'bg-gray-200' };
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/\d/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    let label = 'Weak';
    let colorClass = 'bg-red-500';
    if (score === 2) {
      label = 'Fair';
      colorClass = 'bg-orange-500';
    } else if (score === 3) {
      label = 'Strong';
      colorClass = 'bg-emerald-500';
    } else if (score === 4) {
      label = 'Very Strong';
      colorClass = 'bg-teal-400';
    }
    return { score, label, colorClass };
  };

  const strength = getPasswordStrength(password);

  const roleOptions = [
    { value: 'user', label: 'Patient / Individual' },
    { value: 'doctor', label: 'Doctor / Clinician' }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="flex flex-col gap-6"
    >
      <div className="text-center md:text-left">
        <h2 className="text-2xl font-display font-extrabold text-gray-800 dark:text-white leading-tight">
          Create account
        </h2>
        <p className="text-xs text-gray-400 mt-1.5 font-medium">
          Start your personalized hormonal health screening journey.
        </p>
      </div>

      {err && (
        <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-950/50 rounded-2xl text-xs text-red-600 dark:text-red-400 font-semibold animate-shake">
          <ShieldAlert className="w-4 h-4 shrink-0 text-red-500" />
          <span>{err}</span>
        </div>
      )}

      {success ? (
        <div className="flex flex-col items-center gap-3 p-6 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-950/50 rounded-3xl text-center">
          <CheckCircle2 className="w-10 h-10 text-emerald-500" />
          <h3 className="text-sm font-bold text-emerald-800 dark:text-emerald-300">Registration Initiated!</h3>
          <p className="text-xs text-emerald-700 dark:text-emerald-400 leading-relaxed font-medium">
            {success}
          </p>
          <div className="text-[10px] text-gray-500 dark:text-gray-400 leading-relaxed mt-2 bg-white/70 dark:bg-surface-darkSecondary p-4 rounded-2xl border border-gray-100 dark:border-surface-darkTertiary flex flex-col gap-1.5 text-left font-medium">
            <span className="font-bold text-gray-700 dark:text-gray-200 uppercase tracking-widest text-[8px]">Development Note:</span>
            We sent a mock email. Please view your Node.js server console terminal. Copy the verification URL to verify this account.
          </div>
          <Link to="/login" className="w-full mt-4">
            <GradientButton variant="primary" fullWidth>Proceed to Sign In</GradientButton>
          </Link>
        </div>
      ) : (
        <>
          {/* Google OAuth Button */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-3 border border-gray-200 dark:border-surface-darkTertiary hover:bg-gray-50 dark:hover:bg-surface-darkTertiary bg-transparent text-gray-700 dark:text-gray-200 rounded-2xl font-bold text-xs transition-all duration-200 shadow-sm"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            Continue with Google
          </button>

          <div className="relative flex items-center justify-center my-1">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100 dark:border-surface-darkTertiary" />
            </div>
            <span className="relative px-3 bg-white dark:bg-surface-darkSecondary text-[10px] text-gray-400 uppercase tracking-widest font-bold">
              or signup with email
            </span>
          </div>

          <form onSubmit={handleRegister} className="flex flex-col gap-4">
            <div className="relative">
              <Input
                label="Full Name"
                type="text"
                placeholder="Sarah Connor"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="pl-10"
              />
              <User className="absolute left-3 bottom-3 text-gray-400 w-4 h-4" />
            </div>

            <div className="relative">
              <Input
                label="Email Address"
                type="email"
                placeholder="sarah@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="pl-10"
              />
              <Mail className="absolute left-3 bottom-3 text-gray-400 w-4 h-4" />
            </div>

            <div className="relative flex flex-col gap-1.5">
              <div className="relative">
                <Input
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pl-10"
                />
                <Lock className="absolute left-3 bottom-3 text-gray-400 w-4 h-4" />
              </div>

              {/* Password strength visualizer */}
              {password && (
                <div className="flex flex-col gap-1 px-1">
                  <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    <span>Password Strength:</span>
                    <span className={strength.score >= 3 ? 'text-emerald-500' : 'text-orange-500'}>
                      {strength.label}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1 mt-1">
                    {[1, 2, 3, 4].map((barIndex) => (
                      <div
                        key={barIndex}
                        className={`h-1.5 rounded-full transition-all duration-350 ${
                          barIndex <= strength.score ? strength.colorClass : 'bg-gray-100 dark:bg-surface-darkTertiary'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[9px] text-gray-400 leading-tight mt-1">
                    Must be at least 6 chars, contain 1 uppercase letter, 1 digit, and 1 symbol.
                  </span>
                </div>
              )}
            </div>

            <Select
              label="Account Type"
              options={roleOptions}
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />

            <GradientButton
              type="submit"
              variant="primary"
              loading={loading}
              disabled={loading}
              fullWidth
              className="mt-2"
            >
              Create Account
            </GradientButton>
          </form>
        </>
      )}

      {!success && (
        <div className="text-center text-xs text-gray-500 dark:text-gray-400 mt-2 font-medium">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-secondary-600 dark:text-secondary-400 font-extrabold hover:text-secondary-500 hover:underline transition-colors"
          >
            Sign In
          </Link>
        </div>
      )}
    </motion.div>
  );
};

export default Register;
