import { GoogleGenerativeAI } from '@google/generative-ai';
import logger from '../utils/logger.js';

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    logger.warn('[GeminiService] GEMINI_API_KEY is not defined. AI requests will fall back to local responses.');
    return null;
  }
  return new GoogleGenerativeAI(apiKey);
};

const SYSTEM_PROMPT = `You are FemWell AI, a compassionate, evidence-based women's health assistant.
You specialize in PCOS, PCOD, thyroid disorders, uterine fibroids, endometriosis,
cervical health, and endometrial health. You are empathetic, never judgmental,
and always grounded in established medical guidelines (Rotterdam Criteria, ATA
Guidelines, ACOG guidance). You NEVER diagnose — you explain risk patterns and
always recommend consulting a qualified gynecologist or endocrinologist for
clinical diagnosis. Keep responses clear, structured, and emotionally supportive.`;

/**
 * Helper to call Gemini model with fallback and structured response handling
 */
export async function callGemini(prompt, systemInstruction = SYSTEM_PROMPT, asJson = true) {
  const genAI = getGeminiClient();
  if (!genAI) {
    throw new Error('Gemini API Key missing');
  }

  // Attempt 1.5 Pro first, fallback to 1.5 Flash
  const models = ['gemini-1.5-pro', 'gemini-1.5-flash'];
  
  for (const modelName of models) {
    try {
      logger.info(`[GeminiService] Calling ${modelName}...`);
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction
      });

      const generationConfig = {
        temperature: 0.3,
        ...(asJson ? { responseMimeType: 'application/json' } : {})
      };

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig
      });

      const responseText = result.response.text();
      
      if (asJson) {
        try {
          return JSON.parse(responseText.trim());
        } catch (jsonErr) {
          logger.error(`[GeminiService] JSON parse error on response from ${modelName}:`, jsonErr.message);
          // Try to extract JSON from markdown fences if any
          const cleanText = responseText.replace(/```json|```/g, '').trim();
          return JSON.parse(cleanText);
        }
      }

      return responseText;
    } catch (err) {
      logger.error(`[GeminiService] Error with ${modelName}:`, err.message);
      if (modelName === models[models.length - 1]) {
        throw err;
      }
    }
  }
}

/**
 * 1. Conversational chatbot with context memory
 */
export async function chatWithAssistant(conversationHistory = [], newMessage, userContext = {}) {
  try {
    const age = userContext.age || 'N/A';
    const recentAssessments = JSON.stringify(userContext.recentAssessments || []);
    const activeConditions = JSON.stringify(userContext.activeConditions || []);
    const ragContext = userContext.ragContext || '';

    const contextInstruction = `
User Profile context:
- Age: ${age}
- Active tracked symptoms/conditions: ${activeConditions}
- Recent screenings: ${recentAssessments}
${ragContext ? `\nClinical Reference Context (use this to ground your reply and add citations where appropriate):\n${ragContext}` : ''}

Format the response strictly as a JSON object matching this schema:
{
  "reply": "your supportive text answer here",
  "suggestedFollowUps": ["Question pill 1?", "Question pill 2?", "Question pill 3?"]
}
`;

    // Map message history to a simple text context
    const historyText = conversationHistory
      .slice(-10) // Limit to last 10 messages for token efficiency
      .map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
      .join('\n');

    const prompt = `${contextInstruction}\n\nChat History:\n${historyText}\nUser: ${newMessage}\nAssistant:`;

    const result = await callGemini(prompt, SYSTEM_PROMPT, true);
    return result;
  } catch (error) {
    logger.error('[GeminiService] chatWithAssistant failed, using fallback:', error.message);
    return {
      reply: "I'm having trouble connecting to my knowledge base right now. Let's talk about how you're feeling overall, or check your wellness dashboard for daily trackers. Remember to always consult with a doctor for diagnoses.",
      suggestedFollowUps: [
        "What are common PCOS symptoms?",
        "When should I see a gynecologist?",
        "Tell me about cycle tracking."
      ]
    };
  }
}

/**
 * 2. Symptom explanation
 */
export async function explainSymptom(symptomName, userContext = {}) {
  try {
    const prompt = `
Explain the symptom: "${symptomName}"
User Context: Age: ${userContext.age || 'N/A'}, Active Tracked Conditions: ${JSON.stringify(userContext.activeConditions || [])}.

Format the response strictly as a JSON object matching this schema:
{
  "explanation": "Provide a simple, clear explanation of this symptom and why it happens (100-150 words).",
  "whenToWorry": "List specific signs or warning flags where clinical consult is urgent.",
  "relatedConditions": ["Condition name 1", "Condition name 2"]
}
`;

    const result = await callGemini(prompt, SYSTEM_PROMPT, true);
    return result;
  } catch (error) {
    logger.error('[GeminiService] explainSymptom failed, using fallback:', error.message);
    return {
      explanation: `The symptom "${symptomName}" is associated with biological adjustments or hormonal imbalances. In women's health, tracking the frequency, intensity, and timing of symptoms relative to your cycle helps identify underlying triggers.`,
      whenToWorry: "Consult a healthcare provider immediately if the symptom is accompanied by high fever, sudden intense pain, severe dizziness, or heavy bleeding.",
      relatedConditions: ["Hormonal Imbalance", "General Endocrine Shift"]
    };
  }
}

/**
 * 3. Risk score narrative (powers Explainable AI)
 */
export async function generateRiskNarrative(disease, riskScore, contributingFactors = [], userResponses = []) {
  try {
    const prompt = `
Explain the screening result for condition focus: "${disease}".
The calculated mathematical risk score is ${riskScore}/100.
Contributing Factors submitted: ${JSON.stringify(contributingFactors)}.
User Responses: ${JSON.stringify(userResponses)}.

Format the response strictly as a JSON object matching this schema:
{
  "summary": "Provide a clinical yet supportive explanation of why the user received this risk score. Cite guidelines if applicable. Do not diagnose (120-150 words).",
  "topFactors": [
    { "label": "Factor name 1", "weight": 25, "impact": "high" },
    { "label": "Factor name 2", "weight": 15, "impact": "moderate" }
  ],
  "recommendations": {
    "diet": ["Diet recommendation 1", "Diet recommendation 2"],
    "exercise": ["Exercise recommendation 1", "Exercise recommendation 2"],
    "lifestyle": ["Lifestyle recommendation 1", "Lifestyle recommendation 2"]
  }
}
`;

    const result = await callGemini(prompt, SYSTEM_PROMPT, true);
    return result;
  } catch (error) {
    logger.error('[GeminiService] generateRiskNarrative failed, using fallback:', error.message);
    return {
      summary: `Your screening index of ${riskScore}/100 indicates a risk profile worth monitoring. This score is aggregated from reported signs such as cycles, stress parameters, and physical symptoms matching international guidelines.`,
      topFactors: contributingFactors.map(f => ({ label: f, weight: 10, impact: 'moderate' })),
      recommendations: {
        diet: ["Incorporate anti-inflammatory foods, leafy greens, and whole grains."],
        exercise: ["Engage in 30 minutes of daily low-impact movement (brisk walking, yoga)."],
        lifestyle: ["Maintain consistent sleep patterns and practice stress-lowering techniques."]
      }
    };
  }
}

/**
 * 4. Daily health coach tips
 */
export async function generateDailyCoachTips(userProfile = {}, recentLogs = {}) {
  try {
    const prompt = `
Generate daily wellness recommendations for:
- User Profile: ${JSON.stringify(userProfile)}
- Recent Logs (last 7 days water, cycle phase, mood, symptoms): ${JSON.stringify(recentLogs)}

Format the response strictly as a JSON object matching this schema:
{
  "dietTip": "Short, actionable meal or nutrition tip tailored to their profile (1 sentence).",
  "exerciseTip": "Short fitness or stretching recommendation tailored to their phase/profile (1 sentence).",
  "hydrationTip": "Actionable hydration tip (1 sentence).",
  "menstrualTip": "Tip matching their menstrual cycle phase (e.g. Follicular, Luteal) or hormone wellness (1 sentence)."
}
`;

    const result = await callGemini(prompt, SYSTEM_PROMPT, true);
    return result;
  } catch (error) {
    logger.error('[GeminiService] generateDailyCoachTips failed, using fallback:', error.message);
    return {
      dietTip: "Focus on consuming high-fiber, low-glycemic complexes and balanced lean proteins today.",
      exerciseTip: "Engage in gentle stretching, pelvic floor exercises, or moderate-intensity walks.",
      hydrationTip: "Aim to consume at least 2.5 liters of water to support metabolic waste clearance.",
      menstrualTip: "Listen to your body's energy levels and track any symptoms in your wellness calendar."
    };
  }
}

/**
 * 5. Follow-up question generator (for adaptive assessment if needed)
 */
export async function generateFollowUpQuestion(disease, currentResponses = []) {
  try {
    const prompt = `
Given the condition focus: "${disease}" and current responses: ${JSON.stringify(currentResponses)}.
Generate a highly relevant clinical follow-up question.

Format the response strictly as a JSON object matching this schema:
{
  "question": "The follow up question text?",
  "options": ["Option 1", "Option 2", "Option 3"],
  "reasoning": "Brief medical reason for asking this question."
}
`;
    const result = await callGemini(prompt, SYSTEM_PROMPT, true);
    return result;
  } catch (error) {
    logger.error('[GeminiService] generateFollowUpQuestion failed:', error.message);
    return {
      question: "Are you currently experiencing chronic pelvic discomfort or cycle delays?",
      options: ["Yes, frequently", "Sometimes", "No, never"],
      reasoning: "To evaluate chronic symptoms against endocrine guidelines."
    };
  }
}

/**
 * 6. Doctor Appointment Prep Sheet
 */
export async function generateAppointmentPrep(disease, assessmentData = {}) {
  try {
    const prompt = `
Generate a clinic consultation preparation sheet for a patient's visit.
Focus Condition: "${disease}"
Assessment Data: ${JSON.stringify(assessmentData)}

Format the response strictly as a JSON object matching this schema:
{
  "questionsToAsk": [
    "Question 1 (e.g. Could this be related to my high TSH levels?)",
    "Question 2",
    "Question 3"
  ],
  "symptomSummary": "A concise summary of symptoms and risk factors reported by the patient suitable for a clinician's quick read.",
  "keyPointsToMention": [
    "Point 1 (e.g. Cycle duration averages 38 days)",
    "Point 2",
    "Point 3"
  ]
}
`;

    const result = await callGemini(prompt, SYSTEM_PROMPT, true);
    return result;
  } catch (error) {
    logger.error('[GeminiService] generateAppointmentPrep failed, using fallback:', error.message);
    return {
      questionsToAsk: [
        "What specific hormone levels (e.g. TSH, Free T3/T4, LH/FSH) should we check?",
        "Could my symptoms point toward PCOS or a thyroid disorder?",
        "What lifestyle adjustments do you recommend for symptom management?"
      ],
      symptomSummary: `Patient presented with screening metrics indicating moderate to high risk index for ${disease}. Key complaints include cycles irregularities and typical physiological markers.`,
      keyPointsToMention: [
        "History of menstrual irregularities or cycle delays",
        "Recent symptom tracking logs and severity levels",
        "Family history of endocrine or reproductive conditions"
      ]
    };
  }
}
