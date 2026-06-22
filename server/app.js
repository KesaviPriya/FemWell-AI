import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import passport from './config/passport.js';
import errorHandler from './middleware/errorHandler.middleware.js';
import { generalRateLimiter } from './middleware/rateLimiter.middleware.js';

// Import Routers
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import assessmentRoutes from './routes/assessment.routes.js';
import reportRoutes from './routes/report.routes.js';
import aiRoutes from './routes/ai.routes.js';
import journalRoutes from './routes/journal.routes.js';
import symptomRoutes from './routes/symptom.routes.js';
import moodRoutes from './routes/mood.routes.js';
import cycleRoutes from './routes/cycle.routes.js';
import doctorRoutes from './routes/doctor.routes.js';
import knowledgeRoutes from './routes/knowledge.routes.js';
import adminRoutes from './routes/admin.routes.js';
import blogRoutes from './routes/blog.routes.js';
import chatRoutes from './routes/chat.routes.js';
import nutritionRoutes from './routes/nutrition.routes.js';
import fitnessRoutes from './routes/fitness.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// --- SECURITY & POLICY MIDDLEWARES ---
app.use(helmet({
  crossOriginResourcePolicy: false // Allows loading local static files on the frontend
}));

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
  })
);

// General Route Rate Limiting
app.use(generalRateLimiter);

// Body Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Custom lightweight cookie-parser middleware (reduces npm package dependencies)
app.use((req, res, next) => {
  req.cookies = {};
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    cookieHeader.split(';').forEach((cookie) => {
      const parts = cookie.split('=');
      const name = parts[0].trim();
      const val = parts.slice(1).join('=').trim();
      req.cookies[name] = decodeURIComponent(val);
    });
  }
  next();
});

// Initialize Passport
app.use(passport.initialize());

// Serve Static Uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- API ROUTES ---
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/user', userRoutes);
app.use('/api/v1/assessment', assessmentRoutes);
app.use('/api/v1/report', reportRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/journal', journalRoutes);
app.use('/api/v1/symptom', symptomRoutes);
app.use('/api/v1/mood', moodRoutes);
app.use('/api/v1/cycle', cycleRoutes);
app.use('/api/v1/doctor', doctorRoutes);
app.use('/api/v1/knowledge', knowledgeRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/blog', blogRoutes);
app.use('/api/v1/chat', chatRoutes);
app.use('/api/v1/nutrition', nutritionRoutes);
app.use('/api/v1/fitness', fitnessRoutes);

// Base route for connectivity check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', timestamp: new Date() });
});

// --- GLOBAL ERROR HANDLING ---
app.use(errorHandler);

export default app;
