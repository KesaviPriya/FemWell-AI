# FemWell AI — Capstone Demo Guide

## Pre-Demo Setup (Do This Before Presenting)
1. Start backend: `cd server && npm run dev`
2. Start frontend: `cd client && npm run dev`
3. Seed knowledge base: `cd server && node scripts/seedKnowledge.js`
4. Run AI engine tests: `node scripts/testAIEngines.js`
5. Open browser to http://localhost:5173

## Demo Credentials
| Role    | Email                    | Password        |
|---------|--------------------------|-----------------|
| User    | demo.user@femwell.ai     | Demo@FemWell123 |
| Doctor  | demo.doctor@femwell.ai   | Demo@FemWell123 |
| Admin   | demo.admin@femwell.ai    | Demo@FemWell123 |

(Seed these accounts using: `node scripts/seedDemoUsers.js`)

## Recommended Demo Flow (12 Minutes)

### Minute 1–2: Landing Page
- Show the landing page hero, conditions covered section, and statistics section.
- Point out the mandatory medical disclaimer banner: *"FemWell AI is a preventive health screening and educational tool. It does not provide medical diagnoses. Always consult a licensed healthcare provider for medical advice, diagnosis, or treatment."*
- Click "Start Free Screening" to register (or log in as `demo.user@femwell.ai`).

### Minute 3–4: Dashboard
- Show the interactive Health Score circular gauge widget and its category breakdowns.
- Show the Risk Summary Grid displaying risk levels (LOW/MODERATE/HIGH/CRITICAL) for all 7 conditions.
- Show the personalized AI Insight card and the Quick Actions panel.

### Minute 5–6: PCOS Assessment
- Click "Start Assessment" → Select PCOS.
- Answer 5–6 questions demonstrating the stepper UI and progress bar.
- Submit → Show animated AI analysis loading state.
- Show results: risk badge, score meter, explainability factor importance chart (SHAP-style), and actionable recommendations.
- Note the disclaimer on the result panel.

### Minute 7–8: Report Upload
- Navigate to "Report Upload" and drag-and-drop the mock blood test report file.
- Start parsing → Show OCR progress indicators.
- View the parsed parameters table highlighting normal, low, high, and critical values in green, yellow, and red.
- View the AI plain-language interpretation summary and questions to ask their doctor.

### Minute 9: Wellness Dashboard
- Show the Cycle Tracker widget with period markings and predicted next period date.
- Show the Symptom Heatmap and the Mood Trend line chart.

### Minute 10: Health Passport
- Navigate to "Health Passport".
- Click "Download PDF" and open the generated A4 document showing the patient profile, risk matrix, active symptoms, and recommendations.

### Minute 11: Doctor Portal
- Log out and log in as `demo.doctor@femwell.ai`.
- Show patient lists filtered by risk level. Open the demo user's shared profile.
- Write clinical consultation notes and mark the assessment as reviewed.

### Minute 12: Learning Center (RAG Demo)
- Navigate to the "Learning Center" Q&A.
- Type: "What is the connection between insulin resistance and PCOS?"
- Show the AI-synthesized response grounded in local knowledge chunks, highlighting cited references and the educational disclaimer.

---

## Common Questions & Answers for Viva

**Q: How is this different from a regular chatbot?**
A: FemWell AI is not a chatbot. It is a structured multi-disease risk assessment system using weighted clinical question banks, custom AI risk scoring, and explainable AI to quantify risks for specific conditions, outputting structured risk reports.

**Q: How does the AI explainability work?**
A: Each assessment generates a feature importance array showing which factors contributed most to the risk score and by how much. This is rendered as a SHAP-like horizontal bar chart so users understand exactly why they received their score.

**Q: What happens if OpenAI API is unavailable?**
A: The system falls back to a local rule-based scoring engine that produces the same output format using weighted scoring and pre-defined recommendation templates. The app remains fully functional.

**Q: How does RAG work in the Learning Center?**
A: User questions are converted to vector embeddings and matched against a Pinecone vector database of curated medical knowledge chunks. The top-matching chunks are retrieved and passed to GPT-4o as context to generate a grounded, evidence-based answer. If Pinecone or OpenAI is unavailable, a local TF-IDF matcher performs cosine similarity search over in-memory knowledge array chunks.

**Q: Is this a medical diagnosis system?**
A: No. FemWell AI is explicitly a preventive screening and educational tool. Every output screen displays a mandatory disclaimer. The platform recommends consulting a licensed healthcare provider for any medical decisions.
