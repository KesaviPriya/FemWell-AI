# 🌸 FemWell AI - Commit History Generator (PowerShell)
# This script initializes git (if not done) and runs the chronological commits step-by-step.

Write-Host "==============================================" -ForegroundColor Magenta
Write-Host "  🌸 FemWell AI Git Commit History Generator  " -ForegroundColor Magenta
Write-Host "==============================================" -ForegroundColor Magenta
Write-Host ""

# Ensure git is installed
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
    Write-Error "Git is not installed or not in PATH. Please install Git and try again."
    Exit 1
}

# Initialize Git repo if it doesn't exist
if (-not (Test-Path .git)) {
    Write-Host "Initializing new Git repository..." -ForegroundColor Yellow
    git init
} else {
    Write-Host "Git repository already initialized." -ForegroundColor Green
}

# Clean any existing index to make sure commits are clean
Write-Host "Resetting git index..." -ForegroundColor Yellow
git reset

# Helper function to stage files and commit
function Add-Commit {
    param(
        [string[]]$Paths,
        [string]$Message
    )
    Write-Host "----------------------------------------------" -ForegroundColor Cyan
    Write-Host "Staging files for: $Message..." -ForegroundColor Yellow
    
    foreach ($path in $Paths) {
        if (Test-Path $path) {
            git add $path
        }
    }
    
    # Check if there are staged changes before committing
    $status = git status --porcelain
    if ($status) {
        Write-Host "Committing..." -ForegroundColor Green
        git commit -m "$Message"
    } else {
        Write-Host "No changes staged. Skipping commit." -ForegroundColor DarkGray
    }
}

# 1. Initialize FemWell AI project structure
Add-Commit -Paths @(
    "README.md", "DEMO_GUIDE.md", "render.yaml", "package-lock.json",
    "client/package.json", "client/package-lock.json", "client/vite.config.js", "client/index.html", 
    "client/postcss.config.js", "client/tailwind.config.js", "client/eslint.config.js", "client/vercel.json", 
    "client/.env.example", "client/.gitignore", "client/README.md",
    "server/package.json", "server/package-lock.json", "server/.env.example", "server/app.js", "server/server.js", "server/render.yaml"
) -Message "Initialize FemWell AI project structure"

# 2. Set up React application architecture
Add-Commit -Paths @(
    "client/src/main.jsx", "client/src/App.jsx", "client/src/App.css", "client/src/index.css", "client/src/styles/index.css",
    "client/src/context/ThemeContext.jsx",
    "client/src/hooks/useLocalStorage.js",
    "client/src/utils/animationVariants.js",
    "client/src/store/store.js",
    "client/src/services/api.js"
) -Message "Set up React application architecture"

# 3. Set up Mongoose models and database configuration
Add-Commit -Paths @(
    "server/config/db.js",
    "server/models/User.js", "server/models/DoctorProfile.js", "server/models/Assessment.js", "server/models/Report.js", 
    "server/models/ActivityLog.js", "server/models/CycleLog.js", "server/models/SymptomLog.js", "server/models/MoodLog.js", 
    "server/models/ChatMessage.js", "server/models/ChatSession.js", "server/models/ConsultationNote.js", "server/models/FitnessPlan.js", 
    "server/models/HealthJournal.js", "server/models/HealthScore.js", "server/models/KnowledgeBase.js", "server/models/Notification.js", 
    "server/models/NutritionPlan.js"
) -Message "Set up Mongoose models and database configuration"

# 4. Implement authentication system
Add-Commit -Paths @(
    "server/controllers/auth.controller.js", "server/routes/auth.routes.js", "server/validators/auth.validator.js",
    "server/middleware/auth.middleware.js", "server/middleware/role.middleware.js", "server/middleware/validate.middleware.js",
    "server/utils/tokenUtils.js", "server/config/passport.js",
    "client/src/store/slices/authSlice.js", "client/src/hooks/useAuth.js",
    "client/src/pages/Login.jsx", "client/src/pages/Register.jsx", "client/src/pages/ForgotPassword.jsx", 
    "client/src/pages/ResetPassword.jsx", "client/src/pages/VerifyEmail.jsx", "client/src/pages/OAuthSuccess.jsx"
) -Message "Implement authentication system"

# 5. Create reusable healthcare UI components
Add-Commit -Paths @(
    "client/src/components/common",
    "client/src/components/layout",
    "client/src/pages/NotFound.jsx"
) -Message "Create reusable healthcare UI components"

# 6. Develop patient dashboard and navigation
Add-Commit -Paths @(
    "client/src/pages/Dashboard.jsx", "client/src/pages/Profile.jsx",
    "client/src/components/charts/HealthScoreGauge.jsx",
    "client/src/hooks/useHealthScore.js",
    "client/src/store/slices/notificationSlice.js"
) -Message "Develop patient dashboard and navigation"

# 7. Build health screening questionnaire
Add-Commit -Paths @(
    "server/config/riskWeights.js", "server/config/redFlags.js",
    "server/validators/assessment.validator.js",
    "server/controllers/assessment.controller.js", "server/routes/assessment.routes.js",
    "client/src/store/slices/assessmentSlice.js", "client/src/hooks/useAssessment.js",
    "client/src/components/assessment",
    "client/src/components/charts/RiskRadarChart.jsx",
    "client/src/pages/AssessmentPage.jsx", "client/src/pages/AssessmentResultPage.jsx"
) -Message "Build health screening questionnaire"

# 8. Develop menstrual tracking module
Add-Commit -Paths @(
    "server/controllers/cycle.controller.js", "server/routes/cycle.routes.js",
    "client/src/utils/cyclePredictor.js",
    "client/src/store/slices/symptomSlice.js",
    "client/src/pages/MenstrualPage.jsx",
    "client/src/components/charts/CycleLengthsChart.jsx", "client/src/components/charts/SymptomTrendsChart.jsx"
) -Message "Develop menstrual tracking module"

# 9. Add nutrition tracking functionality
Add-Commit -Paths @(
    "server/controllers/nutrition.controller.js", "server/routes/nutrition.routes.js",
    "client/src/pages/NutritionPage.jsx", "client/src/components/landing/NutritionSection.jsx",
    "client/src/components/charts/WeightTrendsChart.jsx"
) -Message "Add nutrition tracking functionality"

# 10. Implement fitness recommendations and plans
Add-Commit -Paths @(
    "server/controllers/fitness.controller.js", "server/routes/fitness.routes.js",
    "client/src/pages/FitnessPage.jsx", "client/src/components/landing/FitnessSection.jsx"
) -Message "Implement fitness recommendations and plans"

# 11. Build medical journal and daily tracking
Add-Commit -Paths @(
    "server/controllers/journal.controller.js", "server/routes/journal.routes.js",
    "server/controllers/symptom.controller.js", "server/routes/symptom.routes.js",
    "server/controllers/mood.controller.js", "server/routes/mood.routes.js",
    "client/src/store/slices/journalSlice.js",
    "client/src/pages/JournalPage.jsx", "client/src/pages/WellnessPage.jsx"
) -Message "Build medical journal and daily tracking"

# 12. Create clinical chatbot assistant
Add-Commit -Paths @(
    "server/controllers/chat.controller.js", "server/routes/chat.routes.js",
    "client/src/pages/ChatbotPage.jsx", "client/src/components/common/FloatingChatbot.jsx"
) -Message "Create clinical chatbot assistant"

# 13. Implement OCR medical report uploader
Add-Commit -Paths @(
    "server/config/labReferenceRanges.js",
    "server/middleware/upload.middleware.js",
    "server/services/ocr",
    "server/services/reportIntelligence",
    "server/controllers/report.controller.js", "server/routes/report.routes.js",
    "client/src/store/slices/reportSlice.js", "client/src/hooks/useReport.js",
    "client/src/components/reports",
    "client/src/pages/ReportsPage.jsx", "client/src/pages/ReportUploadPage.jsx", "client/src/pages/ReportDetailPage.jsx"
) -Message "Implement OCR medical report uploader"

# 14. Integrate explainable AI disease risk engine
Add-Commit -Paths @(
    "server/services/explainableAI",
    "server/services/ai",
    "server/controllers/ai.controller.js", "server/routes/ai.routes.js",
    "server/services/gemini.service.js",
    "server/services/rag",
    "server/services/pdf",
    "client/src/pages/LearningCenterPage.jsx", "client/src/pages/HealthPassportPage.jsx", "client/src/pages/BlogPage.jsx", "client/src/pages/BlogPostDetailPage.jsx"
) -Message "Integrate explainable AI disease risk engine"

# 15. Create doctor and admin workflow dashboard
Add-Commit -Paths @(
    "server/controllers/doctor.controller.js", "server/routes/doctor.routes.js",
    "server/controllers/admin.controller.js", "server/routes/admin.routes.js",
    "server/controllers/user.controller.js", "server/routes/user.routes.js",
    "client/src/pages/DoctorDashboard.jsx", "client/src/pages/DoctorPatientDetailPage.jsx", "client/src/pages/AdminDashboard.jsx",
    "client/src/components/doctor"
) -Message "Create doctor and admin workflow dashboard"

# 16. Set up production configurations and seeding utilities
# Stage all other files that haven't been staged yet (remaining assets, landing layouts, helper scripts)
Add-Commit -Paths @(
    "server/scripts",
    "server/services/cloudinary", "server/config/cloudinary.js",
    "server/services/email", "server/middleware/errorHandler.middleware.js", "server/middleware/rateLimiter.middleware.js",
    "server/utils/apiResponse.js", "server/utils/asyncHandler.js", "server/utils/errorCodes.js", "server/utils/logger.js", "server/utils/serviceStatus.js",
    "server/eng.traineddata",
    "client/src/assets",
    "client/src/pages/LandingPage.jsx",
    "client/src/components/landing/Navbar.jsx", "client/src/components/landing/Hero.jsx", "client/src/components/landing/Features.jsx", 
    "client/src/components/landing/Statistics.jsx", "client/src/components/landing/DiseaseCards.jsx", "client/src/components/landing/DoctorShowcase.jsx", 
    "client/src/components/landing/Testimonials.jsx", "client/src/components/landing/FAQ.jsx", "client/src/components/landing/CTA.jsx", "client/src/components/landing/Footer.jsx"
) -Message "Set up production configurations and seeding utilities"

# Final check for any remaining files
git add .
$status = git status --porcelain
if ($status) {
    Write-Host "----------------------------------------------" -ForegroundColor Cyan
    Write-Host "Staging any final missed files..." -ForegroundColor Yellow
    git commit -m "chore: commit final remaining project files"
}

Write-Host ""
Write-Host "==============================================" -ForegroundColor Green
Write-Host "  🌸 Git History Generation Complete!        " -ForegroundColor Green
Write-Host "==============================================" -ForegroundColor Green
Write-Host ""
