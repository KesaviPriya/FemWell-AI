import crypto from 'crypto';
import User from '../models/User.js';
import { generateAccessToken, generateRefreshToken, verifyToken } from '../utils/tokenUtils.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import { sendEmail } from '../services/email/emailService.js';
import logger from '../utils/logger.js';

/**
 * Register a new user account.
 */
export const register = async (req, res, next) => {
  const { name, email, password, role } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json(
        errorResponse('Email is already registered.', ERROR_CODES.VALIDATION_ERROR)
      );
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'user',
      isEmailVerified: false,
      emailVerificationToken: verificationToken
    });

    const verifyUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/verify-email/${verificationToken}`;
    
    // Send email (runs asynchronously in background)
    sendEmail({
      to: user.email,
      subject: 'Verify Your FemWell AI Account',
      templateName: 'verification',
      replacements: { name: user.name, url: verifyUrl }
    });

    logger.info(`User registered successfully: ${email}`);

    res.status(201).json(
      successResponse('Registration successful. Please check your email to verify your account.', {
        id: user._id,
        email: user.email,
        isEmailVerified: false
      })
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Login user and issue JWTs.
 */
export const login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json(
        errorResponse('Invalid email or password credentials.', ERROR_CODES.AUTH_UNAUTHORIZED)
      );
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json(
        errorResponse('Invalid email or password credentials.', ERROR_CODES.AUTH_UNAUTHORIZED)
      );
    }

    if (!user.isEmailVerified && process.env.NODE_ENV !== 'development') {
      return res.status(403).json(
        errorResponse(
          'Please verify your email address before logging in.',
          ERROR_CODES.AUTH_UNAUTHORIZED
        )
      );
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Store refresh token in user document
    user.refreshTokens = user.refreshTokens || [];
    user.refreshTokens.push(refreshToken);
    user.lastLogin = new Date();
    await user.save();

    // Set HTTP-only Cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    logger.info(`Successful login: ${email}`);

    res.status(200).json(
      successResponse('Login successful.', {
        accessToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar
        }
      })
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Silent JWT Refresh Token.
 */
export const refreshToken = async (req, res, next) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;

  if (!token) {
    return res.status(401).json(
      errorResponse('Refresh token is missing.', ERROR_CODES.AUTH_UNAUTHORIZED)
    );
  }

  try {
    const decoded = verifyToken(
      token,
      process.env.REFRESH_TOKEN_SECRET || 'fallback_refresh_secret_for_dev_only'
    );
    const user = await User.findById(decoded.id);

    if (!user || !user.refreshTokens.includes(token)) {
      return res.status(401).json(
        errorResponse('Invalid or expired refresh session.', ERROR_CODES.AUTH_UNAUTHORIZED)
      );
    }

    // Generate new access token
    const newAccessToken = generateAccessToken(user);

    res.status(200).json(
      successResponse('Access token renewed successfully.', {
        accessToken: newAccessToken
      })
    );
  } catch (err) {
    res.status(401).json(
      errorResponse('Session renewal failed.', ERROR_CODES.AUTH_UNAUTHORIZED, err.message)
    );
  }
};

/**
 * Logout and clear session tokens.
 */
export const logout = async (req, res, next) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;

  try {
    if (token) {
      let decoded = null;
      try {
        decoded = verifyToken(
          token,
          process.env.REFRESH_TOKEN_SECRET || 'fallback_refresh_secret_for_dev_only'
        );
      } catch (err) {
        // Token invalid or expired, ignore
      }

      if (decoded) {
        const user = await User.findById(decoded.id);
        if (user) {
          user.refreshTokens = user.refreshTokens.filter((t) => t !== token);
          await user.save();
        }
      }
    }

    res.clearCookie('refreshToken');
    res.status(200).json(successResponse('Logged out successfully.'));
  } catch (err) {
    next(err);
  }
};

/**
 * Verify Email Token.
 */
export const verifyEmail = async (req, res, next) => {
  const { token } = req.params;

  try {
    const user = await User.findOne({ emailVerificationToken: token });
    if (!user) {
      return res.status(400).json(
        errorResponse('Invalid or expired verification link.', ERROR_CODES.VALIDATION_ERROR)
      );
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    await user.save();

    // Send Welcome Email
    sendEmail({
      to: user.email,
      subject: 'Welcome to FemWell AI!',
      templateName: 'welcomeEmail',
      replacements: { name: user.name, url: `${process.env.CLIENT_URL || 'http://localhost:5173'}/login` }
    });

    res.status(200).json(successResponse('Email verified successfully. You can now log in.'));
  } catch (err) {
    next(err);
  }
};

/**
 * Forgot Password - Send recovery email.
 */
export const forgotPassword = async (req, res, next) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      // Return success to prevent email enumeration attacks
      return res.status(200).json(
        successResponse('If the email exists, a password reset link has been sent.')
      );
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.passwordResetToken = resetToken;
    user.passwordResetExpiry = Date.now() + 60 * 60 * 1000; // 1 hour
    await user.save();

    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password/${resetToken}`;

    sendEmail({
      to: user.email,
      subject: 'Reset Your FemWell AI Password',
      templateName: 'resetPassword',
      replacements: { url: resetUrl }
    });

    res.status(200).json(successResponse('Password reset link sent to email.', { token: resetToken }));
  } catch (err) {
    next(err);
  }
};

/**
 * Reset Password using token.
 */
export const resetPassword = async (req, res, next) => {
  const { token } = req.params;
  const { password } = req.body;

  try {
    const user = await User.findOne({
      passwordResetToken: token,
      passwordResetExpiry: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json(
        errorResponse(
          'Password reset link is invalid or has expired.',
          ERROR_CODES.VALIDATION_ERROR
        )
      );
    }

    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpiry = undefined;
    user.refreshTokens = []; // Invalidate all active sessions for security
    await user.save();

    logger.info(`Password successfully reset for: ${user.email}`);

    res.status(200).json(successResponse('Password has been reset successfully.'));
  } catch (err) {
    next(err);
  }
};

/**
 * Fetch Current Authenticated User details.
 */
export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password -refreshTokens');
    if (!user) {
      return res.status(404).json(errorResponse('User not found.', ERROR_CODES.USER_NOT_FOUND));
    }
    res.status(200).json(successResponse('Current user details retrieved.', user));
  } catch (err) {
    next(err);
  }
};
