# 🌸 FemWell AI — Step-by-Step Git Commit Plan

This document contains a structured, chronological git commit plan to reconstruct a clean git history for the FemWell AI project. The codebase has been analyzed and divided into 16 logical development stages representing its incremental build-up.

---

## 🛠️ Prerequisites & Initialization

To initialize git and execute the plan, follow these commands in the project root:

```bash
# Initialize a new Git repository
git init

# (Optional) Verify that git is initialized
git status
```

---

## 📋 Chronological Commit Steps

### 1. Initialize FemWell AI project structure
Set up root configuration files, Vercel/Render hosting definitions, backend/frontend environments, and documentation.

```bash
git add README.md DEMO_GUIDE.md render.yaml package-lock.json
git add client/package.json client/package-lock.json client/vite.config.js client/index.html client/postcss.config.js client/tailwind.config.js client/eslint.config.js client/vercel.json client/.env.example client/.gitignore client/README.md
git add server/package.json server/package-lock.json server/.env.example server/app.js server/server.js server/render.yaml
git commit -m "Initialize FemWell AI project structure"
```

---

### 2. Set up React application architecture
Configure client source entrypoints, global styles, theme contexts, storage hooks, and central Redux state store.

```bash
git add client/src/main.jsx client/src/App.jsx client/src/App.css client/src/index.css client/src/styles/index.css
git add client/src/context/ThemeContext.jsx
git add client/src/hooks/useLocalStorage.js
git add client/src/utils/animationVariants.js
git add client/src/store/store.js
git add client/src/services/api.js
git commit -m "Set up React application architecture"
```

---

### 3. Set up Mongoose models and database configuration
Establish MongoDB local/Atlas connection logic and define schemas for users, assessments, logs, chatbots, and journals.

```bash
git add server/config/db.js
git add server/models/User.js server/models/DoctorProfile.js server/models/Assessment.js server/models/Report.js server/models/ActivityLog.js server/models/CycleLog.js server/models/SymptomLog.js server/models/MoodLog.js server/models/ChatMessage.js server/models/ChatSession.js server/models/ConsultationNote.js server/models/FitnessPlan.js server/models/HealthJournal.js server/models/HealthScore.js server/models/KnowledgeBase.js server/models/Notification.js server/models/NutritionPlan.js
git commit -m "Set up Mongoose models and database configuration"
```

---

### 4. Implement authentication system
Add full sign-up, login, verification, and reset flows on both client and server, protected by Passport and JWT middleware.

```bash
git add server/controllers/auth.controller.js server/routes/auth.routes.js server/validators/auth.validator.js
git add server/middleware/auth.middleware.js server/middleware/role.middleware.js server/middleware/validate.middleware.js
git add server/utils/tokenUtils.js server/config/passport.js
git add client/src/store/slices/authSlice.js client/src/hooks/useAuth.js
git add client/src/pages/Login.jsx client/src/pages/Register.jsx client/src/pages/ForgotPassword.jsx client/src/pages/ResetPassword.jsx client/src/pages/VerifyEmail.jsx client/src/pages/OAuthSuccess.jsx
git commit -m "Implement authentication system"
```

---

### 5. Create reusable healthcare UI components
Introduce custom UI controls, glassmorphic wrappers, disclaimers, modals, load states, and layout templates.

```bash
git add client/src/components/common/
git add client/src/components/layout/
git add client/src/pages/NotFound.jsx
git commit -m "Create reusable healthcare UI components"
```

---

### 6. Develop patient dashboard and navigation
Build the main dashboard feed, including a circular health score gauge, notification hooks, and profile management page.

```bash
git add client/src/pages/Dashboard.jsx client/src/pages/Profile.jsx
git add client/src/components/charts/HealthScoreGauge.jsx
git add client/src/hooks/useHealthScore.js
git add client/src/store/slices/notificationSlice.js
git commit -m "Develop patient dashboard and navigation"
```

---

### 7. Build health screening questionnaire
Deploy clinical question weight engines and risk thresholds alongside a multi-step diagnostic assessment stepper on the frontend.

```bash
git add server/config/riskWeights.js server/config/redFlags.js
git add server/validators/assessment.validator.js
git add server/controllers/assessment.controller.js server/routes/assessment.routes.js
git add client/src/store/slices/assessmentSlice.js client/src/hooks/useAssessment.js
git add client/src/components/assessment/
git add client/src/components/charts/RiskRadarChart.jsx
git add client/src/pages/AssessmentPage.jsx client/src/pages/AssessmentResultPage.jsx
git commit -m "Build health screening questionnaire"
```

---

### 8. Develop menstrual tracking module
Build cycle prediction algorithms, symptom trackers, and line/bar charts to log cycle lengths and identify patterns.

```bash
git add server/controllers/cycle.controller.js server/routes/cycle.routes.js
git add client/src/utils/cyclePredictor.js
git add client/src/store/slices/symptomSlice.js
git add client/src/pages/MenstrualPage.jsx
git add client/src/components/charts/CycleLengthsChart.jsx client/src/components/charts/SymptomTrendsChart.jsx
git commit -m "Develop menstrual tracking module"
```

---

### 9. Add nutrition tracking functionality
Add nutrition planners, caloric intake loggers, water intake widgets, and body weight timeline charts.

```bash
git add server/controllers/nutrition.controller.js server/routes/nutrition.routes.js
git add client/src/pages/NutritionPage.jsx client/src/components/landing/NutritionSection.jsx
git add client/src/components/charts/WeightTrendsChart.jsx
git commit -m "Add nutrition tracking functionality"
```

---

### 10. Implement fitness recommendations and plans
Establish localized fitness planners and dynamic workout recommendations styled with custom visual assets.

```bash
git add server/controllers/fitness.controller.js server/routes/fitness.routes.js
git add client/src/pages/FitnessPage.jsx client/src/components/landing/FitnessSection.jsx
git commit -m "Implement fitness recommendations and plans"
```

---

### 11. Build medical journal and daily tracking
Enable rich symptom journaling, mood loggers, daily checklists, and holistic wellness calendar views.

```bash
git add server/controllers/journal.controller.js server/routes/journal.routes.js
git add server/controllers/symptom.controller.js server/routes/symptom.routes.js
git add server/controllers/mood.controller.js server/routes/mood.routes.js
git add client/src/store/slices/journalSlice.js
git add client/src/pages/JournalPage.jsx client/src/pages/WellnessPage.jsx
git commit -m "Build medical journal and daily tracking"
```

---

### 12. Create clinical chatbot assistant
Implement chat session handlers and an AI-driven, friendly healthcare conversational widget.

```bash
git add server/controllers/chat.controller.js server/routes/chat.routes.js
git add client/src/pages/ChatbotPage.jsx client/src/components/common/FloatingChatbot.jsx
git commit -m "Create clinical chatbot assistant"
```

---

### 13. Implement OCR medical report uploader
Integrate Multer storage pipelines and Tesseract OCR scripts to extract data from uploaded laboratory reports and analyze them.

```bash
git add server/config/labReferenceRanges.js
git add server/middleware/upload.middleware.js
git add server/services/ocr/
git add server/services/reportIntelligence/
git add server/controllers/report.controller.js server/routes/report.routes.js
git add client/src/store/slices/reportSlice.js client/src/hooks/useReport.js
git add client/src/components/reports/
git add client/src/pages/ReportsPage.jsx client/src/pages/ReportUploadPage.jsx client/src/pages/ReportDetailPage.jsx
git commit -m "Implement OCR medical report uploader"
```

---

### 14. Integrate explainable AI disease risk engine
Equip the app with RAG-based search engines (Cosine/Pinecone), PDF health passport exports, and clinical explanation components.

```bash
git add server/services/explainableAI/
git add server/services/ai/
git add server/controllers/ai.controller.js server/routes/ai.routes.js
git add server/services/gemini.service.js
git add server/services/rag/
git add server/services/pdf/
git add client/src/pages/LearningCenterPage.jsx client/src/pages/HealthPassportPage.jsx client/src/pages/BlogPage.jsx client/src/pages/BlogPostDetailPage.jsx
git commit -m "Integrate explainable AI disease risk engine"
```

---

### 15. Create doctor and admin workflow dashboard
Implement dashboards for clinicians to review patient screening reports, save consultation notes, and monitor risk profiles.

```bash
git add server/controllers/doctor.controller.js server/routes/doctor.routes.js
git add server/controllers/admin.controller.js server/routes/admin.routes.js
git add server/controllers/user.controller.js server/routes/user.routes.js
git add client/src/pages/DoctorDashboard.jsx client/src/pages/DoctorPatientDetailPage.jsx client/src/pages/AdminDashboard.jsx
git add client/src/components/doctor/
git commit -m "Create doctor and admin workflow dashboard"
```

---

### 16. Set up production configurations and seeding utilities
Commit remaining asset files (images, poses, avatars), global Express utilities, landing page structure, and seed scripts.

```bash
git add server/scripts/
git add server/services/cloudinary/ server/config/cloudinary.js
git add server/services/email/ server/middleware/errorHandler.middleware.js server/middleware/rateLimiter.middleware.js
git add server/utils/apiResponse.js server/utils/asyncHandler.js server/utils/errorCodes.js server/utils/logger.js server/utils/serviceStatus.js
git add server/eng.traineddata
git add client/src/assets/
git add client/src/pages/LandingPage.jsx
git add client/src/components/landing/Navbar.jsx client/src/components/landing/Hero.jsx client/src/components/landing/Features.jsx client/src/components/landing/Statistics.jsx client/src/components/landing/DiseaseCards.jsx client/src/components/landing/DoctorShowcase.jsx client/src/components/landing/Testimonials.jsx client/src/components/landing/FAQ.jsx client/src/components/landing/CTA.jsx client/src/components/landing/Footer.jsx
git commit -m "Set up production configurations and seeding utilities"
```
