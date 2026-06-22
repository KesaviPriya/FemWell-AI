#!/bin/bash
# 🌸 FemWell AI - Commit History Generator (Bash)
# This script initializes git (if not done) and runs the chronological commits step-by-step.

# Colors for terminal
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[0;33m'
CYAN='\033[0;36m'
MAGENTA='\033[0;35m'
NC='\033[0m' # No Color

echo -e "${MAGENTA}==============================================${NC}"
echo -e "${MAGENTA}  🌸 FemWell AI Git Commit History Generator  ${NC}"
echo -e "${MAGENTA}==============================================${NC}"
echo ""

# Ensure git is installed
if ! command -v git &> /dev/null; then
    echo -e "${RED}Git is not installed or not in PATH. Please install Git and try again.${NC}"
    exit 1
fi

# Initialize Git repo if it doesn't exist
if [ ! -d .git ]; then
    echo -e "${YELLOW}Initializing new Git repository...${NC}"
    git init
else
    echo -e "${GREEN}Git repository already initialized.${NC}"
fi

# Clean any existing index to make sure commits are clean
echo -e "${YELLOW}Resetting git index...${NC}"
git reset

# Helper function to stage files and commit
add_commit() {
    local message="$1"
    shift
    local paths=("$@")
    
    echo -e "${CYAN}----------------------------------------------${NC}"
    echo -e "${YELLOW}Staging files for: ${message}...${NC}"
    
    for path in "${paths[@]}"; do
        if [ -e "$path" ]; then
            git add "$path"
        fi
    done
    
    # Check if there are staged changes before committing
    if [ -n "$(git status --porcelain)" ]; then
        echo -e "${GREEN}Committing...${NC}"
        git commit -m "$message"
    } else
        echo -e "${NC}No changes staged. Skipping commit.${NC}"
    fi
}

# 1. Initialize FemWell AI project structure
add_commit "Initialize FemWell AI project structure" \
    "README.md" "DEMO_GUIDE.md" "render.yaml" "package-lock.json" \
    "client/package.json" "client/package-lock.json" "client/vite.config.js" "client/index.html" \
    "client/postcss.config.js" "client/tailwind.config.js" "client/eslint.config.js" "client/vercel.json" \
    "client/.env.example" "client/.gitignore" "client/README.md" \
    "server/package.json" "server/package-lock.json" "server/.env.example" "server/app.js" "server/server.js" "server/render.yaml"

# 2. Set up React application architecture
add_commit "Set up React application architecture" \
    "client/src/main.jsx" "client/src/App.jsx" "client/src/App.css" "client/src/index.css" "client/src/styles/index.css" \
    "client/src/context/ThemeContext.jsx" \
    "client/src/hooks/useLocalStorage.js" \
    "client/src/utils/animationVariants.js" \
    "client/src/store/store.js" \
    "client/src/services/api.js"

# 3. Set up Mongoose models and database configuration
add_commit "Set up Mongoose models and database configuration" \
    "server/config/db.js" \
    "server/models/User.js" "server/models/DoctorProfile.js" "server/models/Assessment.js" "server/models/Report.js" \
    "server/models/ActivityLog.js" "server/models/CycleLog.js" "server/models/SymptomLog.js" "server/models/MoodLog.js" \
    "server/models/ChatMessage.js" "server/models/ChatSession.js" "server/models/ConsultationNote.js" "server/models/FitnessPlan.js" \
    "server/models/HealthJournal.js" "server/models/HealthScore.js" "server/models/KnowledgeBase.js" "server/models/Notification.js" \
    "server/models/NutritionPlan.js"

# 4. Implement authentication system
add_commit "Implement authentication system" \
    "server/controllers/auth.controller.js" "server/routes/auth.routes.js" "server/validators/auth.validator.js" \
    "server/middleware/auth.middleware.js" "server/middleware/role.middleware.js" "server/middleware/validate.middleware.js" \
    "server/utils/tokenUtils.js" "server/config/passport.js" \
    "client/src/store/slices/authSlice.js" "client/src/hooks/useAuth.js" \
    "client/src/pages/Login.jsx" "client/src/pages/Register.jsx" "client/src/pages/ForgotPassword.jsx" \
    "client/src/pages/ResetPassword.jsx" "client/src/pages/VerifyEmail.jsx" "client/src/pages/OAuthSuccess.jsx"

# 5. Create reusable healthcare UI components
add_commit "Create reusable healthcare UI components" \
    "client/src/components/common" \
    "client/src/components/layout" \
    "client/src/pages/NotFound.jsx"

# 6. Develop patient dashboard and navigation
add_commit "Develop patient dashboard and navigation" \
    "client/src/pages/Dashboard.jsx" "client/src/pages/Profile.jsx" \
    "client/src/components/charts/HealthScoreGauge.jsx" \
    "client/src/hooks/useHealthScore.js" \
    "client/src/store/slices/notificationSlice.js"

# 7. Build health screening questionnaire
add_commit "Build health screening questionnaire" \
    "server/config/riskWeights.js" "server/config/redFlags.js" \
    "server/validators/assessment.validator.js" \
    "server/controllers/assessment.controller.js" "server/routes/assessment.routes.js" \
    "client/src/store/slices/assessmentSlice.js" "client/src/hooks/useAssessment.js" \
    "client/src/components/assessment" \
    "client/src/components/charts/RiskRadarChart.jsx" \
    "client/src/pages/AssessmentPage.jsx" "client/src/pages/AssessmentResultPage.jsx"

# 8. Develop menstrual tracking module
add_commit "Develop menstrual tracking module" \
    "server/controllers/cycle.controller.js" "server/routes/cycle.routes.js" \
    "client/src/utils/cyclePredictor.js" \
    "client/src/store/slices/symptomSlice.js" \
    "client/src/pages/MenstrualPage.jsx" \
    "client/src/components/charts/CycleLengthsChart.jsx" "client/src/components/charts/SymptomTrendsChart.jsx"

# 9. Add nutrition tracking functionality
add_commit "Add nutrition tracking functionality" \
    "server/controllers/nutrition.controller.js" "server/routes/nutrition.routes.js" \
    "client/src/pages/NutritionPage.jsx" "client/src/components/landing/NutritionSection.jsx" \
    "client/src/components/charts/WeightTrendsChart.jsx"

# 10. Implement fitness recommendations and plans
add_commit "Implement fitness recommendations and plans" \
    "server/controllers/fitness.controller.js" "server/routes/fitness.routes.js" \
    "client/src/pages/FitnessPage.jsx" "client/src/components/landing/FitnessSection.jsx"

# 11. Build medical journal and daily tracking
add_commit "Build medical journal and daily tracking" \
    "server/controllers/journal.controller.js" "server/routes/journal.routes.js" \
    "server/controllers/symptom.controller.js" "server/routes/symptom.routes.js" \
    "server/controllers/mood.controller.js" "server/routes/mood.routes.js" \
    "client/src/store/slices/journalSlice.js" \
    "client/src/pages/JournalPage.jsx" "client/src/pages/WellnessPage.jsx"

# 12. Create clinical chatbot assistant
add_commit "Create clinical chatbot assistant" \
    "server/controllers/chat.controller.js" "server/routes/chat.routes.js" \
    "client/src/pages/ChatbotPage.jsx" "client/src/components/common/FloatingChatbot.jsx"

# 13. Implement OCR medical report uploader
add_commit "Implement OCR medical report uploader" \
    "server/config/labReferenceRanges.js" \
    "server/middleware/upload.middleware.js \
    "server/services/ocr" \
    "server/services/reportIntelligence" \
    "server/controllers/report.controller.js" "server/routes/report.routes.js" \
    "client/src/store/slices/reportSlice.js" "client/src/hooks/useReport.js" \
    "client/src/components/reports" \
    "client/src/pages/ReportsPage.jsx" "client/src/pages/ReportUploadPage.jsx" "client/src/pages/ReportDetailPage.jsx"

# 14. Integrate explainable AI disease risk engine
add_commit "Integrate explainable AI disease risk engine" \
    "server/services/explainableAI" \
    "server/services/ai" \
    "server/controllers/ai.controller.js" "server/routes/ai.routes.js" \
    "server/services/gemini.service.js" \
    "server/services/rag" \
    "server/services/pdf" \
    "client/src/pages/LearningCenterPage.jsx" "client/src/pages/HealthPassportPage.jsx" "client/src/pages/BlogPage.jsx" "client/src/pages/BlogPostDetailPage.jsx"

# 15. Create doctor and admin workflow dashboard
add_commit "Create doctor and admin workflow dashboard" \
    "server/controllers/doctor.controller.js" "server/routes/doctor.routes.js" \
    "server/controllers/admin.controller.js" "server/routes/admin.routes.js" \
    "server/controllers/user.controller.js" "server/routes/user.routes.js" \
    "client/src/pages/DoctorDashboard.jsx" "client/src/pages/DoctorPatientDetailPage.jsx" "client/src/pages/AdminDashboard.jsx" \
    "client/src/components/doctor"

# 16. Set up production configurations and seeding utilities
add_commit "Set up production configurations and seeding utilities" \
    "server/scripts" \
    "server/services/cloudinary" "server/config/cloudinary.js" \
    "server/services/email" "server/middleware/errorHandler.middleware.js" "server/middleware/rateLimiter.middleware.js" \
    "server/utils/apiResponse.js" "server/utils/asyncHandler.js" "server/utils/errorCodes.js" "server/utils/logger.js" "server/utils/serviceStatus.js" \
    "server/eng.traineddata" \
    "client/src/assets" \
    "client/src/pages/LandingPage.jsx" \
    "client/src/components/landing/Navbar.jsx" "client/src/components/landing/Hero.jsx" "client/src/components/landing/Features.jsx" \
    "client/src/components/landing/Statistics.jsx" "client/src/components/landing/DiseaseCards.jsx" "client/src/components/landing/DoctorShowcase.jsx" \
    "client/src/components/landing/Testimonials.jsx" "client/src/components/landing/FAQ.jsx" "client/src/components/landing/CTA.jsx" "client/src/components/landing/Footer.jsx"

# Final check for any remaining files
git add .
if [ -n "$(git status --porcelain)" ]; then
    echo -e "${CYAN}----------------------------------------------${NC}"
    echo -e "${YELLOW}Staging any final missed files...${NC}"
    git commit -m "chore: commit final remaining project files"
fi

echo ""
echo -e "${GREEN}==============================================${NC}"
echo -e "${GREEN}  🌸 Git History Generation Complete!        ${NC}"
echo -e "${GREEN}==============================================${NC}"
echo ""
