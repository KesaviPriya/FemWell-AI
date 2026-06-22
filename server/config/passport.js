import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import User from '../models/User.js';
import logger from '../utils/logger.js';

const hasGoogleOAuth = process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET;

if (hasGoogleOAuth) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/v1/auth/google/callback'
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value;
          if (!email) {
            return done(new Error('No email returned from Google OAuth profile.'), null);
          }

          // Check if user already exists by googleId or email
          let user = await User.findOne({ $or: [{ googleId: profile.id }, { email }] });

          if (user) {
            // Link googleId if it wasn't set (registered with password earlier)
            if (!user.googleId) {
              user.googleId = profile.id;
              if (profile.photos?.[0]?.value && !user.avatar) {
                user.avatar = profile.photos[0].value;
              }
              await user.save();
              logger.info(`Linked Google account for user: ${email}`);
            }
            return done(null, user);
          }

          // Create new user automatically
          user = await User.create({
            name: profile.displayName || 'Google User',
            email,
            googleId: profile.id,
            avatar: profile.photos?.[0]?.value || '',
            role: 'user',
            isEmailVerified: true // Pre-verified since it is via Google account
          });

          logger.info(`Auto-registered new user via Google OAuth: ${email}`);
          return done(null, user);
        } catch (error) {
          logger.error('Google OAuth strategy error:', error.message);
          return done(error, null);
        }
      }
    )
  );
} else {
  logger.warn('Google OAuth keys are missing in .env. Passport Google strategy disabled.');
}

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

export default passport;
