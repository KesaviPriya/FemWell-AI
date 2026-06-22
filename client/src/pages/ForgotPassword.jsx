import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import GradientButton from '../components/common/GradientButton.jsx';
import Input from '../components/common/Input.jsx';
import { Mail, CheckCircle2, AlertCircle, Key, Lock, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: Reset Password, 4: Success
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const navigate = useNavigate();

  const otpRefs = [useRef(), useRef(), useRef(), useRef(), useRef(), useRef()];

  // Reset focus on mount of step 2
  useEffect(() => {
    if (step === 2 && otpRefs[0].current) {
      otpRefs[0].current.focus();
    }
  }, [step]);

  const handleSendEmail = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErr('');
    try {
      const res = await api.post('/auth/forgot-password', { email });
      // Store token for reset step
      const resetToken = res.data.data?.token || '';
      setToken(resetToken);
      setStep(2);
    } catch (error) {
      setErr(error.response?.data?.message || 'Password recovery request failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index, value) => {
    if (isNaN(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Focus next box
    if (value !== '' && index < 5) {
      otpRefs[index + 1].current.focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    // Backspace handling to focus previous
    if (e.key === 'Backspace' && otp[index] === '' && index > 0) {
      otpRefs[index - 1].current.focus();
    }
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    setErr('');
    const code = otp.join('');
    if (code.length < 6) {
      setErr('Please fill out all 6 digits of the verification code.');
      return;
    }
    // Match mock OTP or allow any for development/seeding convenience
    if (code === '123456') {
      setStep(3);
    } else {
      setErr('Invalid OTP code. Please enter the demo code: 123456');
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setErr('Passwords do not match.');
      return;
    }
    setLoading(true);
    setErr('');
    try {
      await api.post(`/auth/reset-password/${token}`, { password });
      setStep(4);
    } catch (error) {
      setErr(error.response?.data?.message || 'Failed to reset password. Token may have expired.');
    } finally {
      setLoading(false);
    }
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

  // Animation variants
  const slideVariants = {
    initial: { opacity: 0, x: 20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 }
  };

  return (
    <div className="flex flex-col gap-6 min-h-[320px] justify-center">
      {/* Progress Dots */}
      <div className="flex items-center justify-center gap-2 mb-2">
        {[1, 2, 3].map((dotIndex) => (
          <div
            key={dotIndex}
            className={`h-2 rounded-full transition-all duration-350 ${
              step === dotIndex
                ? 'w-6 bg-primary-500'
                : step > dotIndex
                ? 'w-2 bg-primary-200 dark:bg-primary-950/40'
                : 'w-2 bg-gray-200 dark:bg-surface-darkTertiary'
            }`}
          />
        ))}
      </div>

      {err && (
        <div className="flex items-center gap-2 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-950/50 rounded-2xl text-xs text-red-600 dark:text-red-400 font-semibold animate-shake">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
          <span>{err}</span>
        </div>
      )}

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            variants={slideVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.25 }}
            className="flex flex-col gap-4"
          >
            <div className="text-center md:text-left">
              <h2 className="text-xl font-display font-extrabold text-gray-800 dark:text-white leading-tight">
                Recover Password
              </h2>
              <p className="text-xs text-gray-400 mt-1.5 font-medium">
                Enter your email address and we'll send a 6-digit OTP to verify your identity.
              </p>
            </div>

            <form onSubmit={handleSendEmail} className="flex flex-col gap-4">
              <div className="relative">
                <Input
                  label="Email Address"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="pl-10"
                />
                <Mail className="absolute left-3 bottom-3 text-gray-400 w-4 h-4" />
              </div>

              <GradientButton
                type="submit"
                variant="primary"
                loading={loading}
                disabled={loading}
                fullWidth
                className="mt-2"
              >
                Send Verification Code
              </GradientButton>
            </form>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            variants={slideVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.25 }}
            className="flex flex-col gap-4"
          >
            <div className="text-center md:text-left">
              <h2 className="text-xl font-display font-extrabold text-gray-800 dark:text-white leading-tight">
                Enter 6-Digit OTP
              </h2>
              <p className="text-xs text-gray-400 mt-1.5 font-medium">
                We've sent a code to <span className="font-bold text-gray-700 dark:text-gray-200">{email}</span>. Enter the OTP below.
              </p>
            </div>

            <form onSubmit={handleVerifyOtp} className="flex flex-col gap-5">
              <div className="flex justify-between gap-2">
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={otpRefs[idx]}
                    type="text"
                    maxLength="1"
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="w-12 h-12 text-center text-lg font-bold border border-gray-200 dark:border-surface-darkTertiary bg-white dark:bg-surface-darkSecondary dark:text-white rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all duration-200"
                  />
                ))}
              </div>

              <div className="text-[10px] text-gray-500 dark:text-gray-400 leading-relaxed font-medium bg-gray-50 dark:bg-surface-darkTertiary/20 p-3.5 rounded-2xl border border-gray-100 dark:border-surface-darkTertiary/50">
                <span className="font-bold text-gray-700 dark:text-gray-200 uppercase tracking-widest text-[8px]">Demo OTP:</span> Use <span className="font-bold text-primary-500">123456</span> to pass OTP screening verification instantly.
              </div>

              <div className="flex flex-col gap-2.5">
                <GradientButton type="submit" variant="primary" fullWidth>
                  Verify Code
                </GradientButton>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full text-xs font-bold text-gray-500 hover:text-gray-700 dark:hover:text-white flex items-center justify-center gap-1.5 py-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Email
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step3"
            variants={slideVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.25 }}
            className="flex flex-col gap-4"
          >
            <div className="text-center md:text-left">
              <h2 className="text-xl font-display font-extrabold text-gray-800 dark:text-white leading-tight">
                Reset Password
              </h2>
              <p className="text-xs text-gray-400 mt-1.5 font-medium">
                Enter and confirm your new secure password.
              </p>
            </div>

            <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
              <div className="relative flex flex-col gap-1.5">
                <div className="relative">
                  <Input
                    label="New Password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-10"
                  />
                  <Lock className="absolute left-3 bottom-3 text-gray-400 w-4 h-4" />
                </div>

                {password && (
                  <div className="flex flex-col gap-1 px-1">
                    <div className="flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                      <span>Strength:</span>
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
                  </div>
                )}
              </div>

              <div className="relative">
                <Input
                  label="Confirm New Password"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="pl-10"
                />
                <Lock className="absolute left-3 bottom-3 text-gray-400 w-4 h-4" />
              </div>

              <GradientButton
                type="submit"
                variant="primary"
                loading={loading}
                disabled={loading}
                fullWidth
                className="mt-2"
              >
                Reset Password
              </GradientButton>
            </form>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div
            key="step4"
            variants={slideVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.25 }}
            className="flex flex-col items-center gap-4 text-center py-4"
          >
            <CheckCircle2 className="w-12 h-12 text-emerald-500" />
            <div>
              <h2 className="text-xl font-display font-extrabold text-gray-800 dark:text-white leading-tight">
                Password Reset Successful
              </h2>
              <p className="text-xs text-gray-400 mt-2 font-medium max-w-xs leading-relaxed">
                Your new password has been verified and applied. You can now access your private dashboard.
              </p>
            </div>

            <GradientButton
              type="button"
              variant="primary"
              fullWidth
              onClick={() => navigate('/login')}
              className="mt-4"
            >
              Sign In Now
            </GradientButton>
          </motion.div>
        )}
      </AnimatePresence>

      {step !== 4 && (
        <div className="text-center text-xs text-gray-500 dark:text-gray-400 mt-2 font-medium">
          Remember your password?{' '}
          <Link
            to="/login"
            className="text-secondary-600 dark:text-secondary-400 font-extrabold hover:text-secondary-500 hover:underline transition-colors"
          >
            Sign In
          </Link>
        </div>
      )}
    </div>
  );
};

export default ForgotPassword;
