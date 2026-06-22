import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Import Models
import User from '../models/User.js';
import CycleLog from '../models/CycleLog.js';
import Assessment from '../models/Assessment.js';
import HealthJournal from '../models/HealthJournal.js';
import ActivityLog from '../models/ActivityLog.js';
import ChatSession from '../models/ChatSession.js';
import ChatMessage from '../models/ChatMessage.js';
import NutritionPlan from '../models/NutritionPlan.js';
import FitnessPlan from '../models/FitnessPlan.js';
import Blog from '../models/Blog.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/femwell';

const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('[Seeder] Database connected successfully.');
  } catch (err) {
    console.error('[Seeder] Database connection error:', err.message);
    process.exit(1);
  }
};

const runSeeder = async () => {
  await connectDB();

  console.log('[Seeder] Commencing comprehensive seed for demo@femwell.ai...');

  const demoEmail = 'demo@femwell.ai';

  try {
    // 1. Clean up existing demo user records to ensure clean slate
    const existingUser = await User.findOne({ email: demoEmail });
    if (existingUser) {
      console.log('[Seeder] Removing existing demo user history...');
      const uId = existingUser._id;
      await User.deleteOne({ _id: uId });
      await CycleLog.deleteMany({ userId: uId });
      await Assessment.deleteMany({ userId: uId });
      await HealthJournal.deleteMany({ userId: uId });
      await ActivityLog.deleteMany({ userId: uId });
      
      const sessions = await ChatSession.find({ userId: uId });
      const sessionIds = sessions.map(s => s._id);
      await ChatMessage.deleteMany({ sessionId: { $in: sessionIds } });
      await ChatSession.deleteMany({ userId: uId });
      
      await NutritionPlan.deleteMany({ userId: uId });
      await FitnessPlan.deleteMany({ userId: uId });
      await Blog.deleteMany({ authorId: uId });
    }

    // 2. Create User
    const user = await User.create({
      name: 'Jane Doe',
      email: demoEmail,
      password: 'Demo@123', // Will be hashed automatically by user schema pre-save hook
      dateOfBirth: new Date('2001-01-15'),
      bloodGroup: 'O+',
      weight: 62,
      height: 164,
      role: 'user',
      isEmailVerified: true,
      isActive: true
    });
    console.log('[Seeder] Created Jane Doe (demo@femwell.ai) user account.');

    // 3. Seed 6 Months Cycle History
    console.log('[Seeder] Seeding 6 months cycle logs...');
    const cycleStartDates = [
      new Date('2026-01-05'),
      new Date('2026-02-02'),
      new Date('2026-03-02'),
      new Date('2026-03-30'),
      new Date('2026-04-27'),
      new Date('2026-05-25')
    ];

    for (let i = 0; i < cycleStartDates.length; i++) {
      await CycleLog.create({
        userId: user._id,
        cycleStartDate: cycleStartDates[i],
        durationDays: 5,
        flowIntensity: 'MODERATE',
        mood: 'Stable',
        painLevel: 3,
        notes: `Cycle entry logged for month ${i + 1}`
      });
    }

    // 4. Seed 3 Assessments (PCOS high / Thyroid moderate / Fibroids low)
    console.log('[Seeder] Seeding risk assessments...');
    // PCOS High Risk
    await Assessment.create({
      userId: user._id,
      conditionType: 'PCOS',
      answers: [
        { questionId: 'cycle_regularity', questionText: 'Cycle regularity status', answer: 'Highly Irregular', weight: 9 },
        { questionId: 'hirsutism', questionText: 'Hirsutism signs', answer: 'Moderate / Severe', weight: 8 },
        { questionId: 'acne', questionText: 'Acne breakouts', answer: 'Yes', weight: 8 }
      ],
      riskScore: 78,
      riskLevel: 'HIGH',
      symptoms: ['Cycle Irregularity', 'Acne', 'Hirsutism'],
      triggerFactors: ['Elevated Androgens', 'Adrenal strain', 'Ovulatory delay'],
      aiExplanation: 'Your answers reflect highly irregular cycles combined with visible hyperandrogenism indicators (persistent acne, excess hair growth), which correlates strongly with PCOS endocrine profiles.',
      aiRecommendations: [
        'Adopt a low-glycemic index (GI) diet to stabilize insulin levels.',
        'Engage in regular strength training at least 3 times weekly.',
        'Schedule a clinical hormone panel (LH/FSH ratio, free testosterone).'
      ],
      featureImportance: [
        { factor: 'Cycle Irregularity', contribution: 40, direction: 'increases_risk', description: 'Highest weight factor' },
        { factor: 'Hirsutism', contribution: 25, direction: 'increases_risk', description: 'Significant visual marker' },
        { factor: 'Acne', contribution: 13, direction: 'increases_risk', description: 'Hormonal breakout indicator' }
      ],
      confidence: 0.9,
      modelVersion: 'Gemini-1.5-Pro-v1',
      provider: 'Google Gemini 1.5 Pro',
      createdAt: new Date('2026-05-18')
    });

    // Thyroid Moderate Risk
    await Assessment.create({
      userId: user._id,
      conditionType: 'HYPOTHYROIDISM',
      answers: [
        { questionId: 'fatigue_level', questionText: 'Daily fatigue severity', answer: 7, weight: 8 },
        { questionId: 'cold_intolerance', questionText: 'Cold intolerance status', answer: 'Mild / Moderate', weight: 7 }
      ],
      riskScore: 48,
      riskLevel: 'MODERATE',
      symptoms: ['Chronic fatigue', 'Cold intolerance'],
      triggerFactors: ['Metabolic sluggishness', 'TSH variation'],
      aiExplanation: 'Moderate fatigue levels combined with cold sensitivity indicate slight sluggishness in thyroid hormone pathways (T3/T4 conversion), typical of early thyroid strain.',
      aiRecommendations: [
        'Ensure adequate dietary selenium and iodine (from eggs, nuts, seafood).',
        'Request a primary TSH blood check from your care physician.',
        'Maintain consistent sleep schedules to optimize recovery.'
      ],
      featureImportance: [
        { factor: 'Fatigue Severity', contribution: 28, direction: 'increases_risk', description: 'Indicates metabolic strain' },
        { factor: 'Cold Intolerance', contribution: 20, direction: 'increases_risk', description: 'Classic sluggish metabolism indicator' }
      ],
      confidence: 0.82,
      modelVersion: 'Local-Rules-v1',
      provider: 'Local Fallback',
      createdAt: new Date('2026-04-18')
    });

    // Uterine Fibroids Low Risk
    await Assessment.create({
      userId: user._id,
      conditionType: 'UTERINE_FIBROIDS',
      answers: [
        { questionId: 'heavy_bleeding_fib', questionText: 'Heavy flow clotting', answer: 'No', weight: 9 },
        { questionId: 'pelvic_pressure', questionText: 'Pelvic pressure feelings', answer: 'Rarely', weight: 7 }
      ],
      riskScore: 15,
      riskLevel: 'LOW',
      symptoms: [],
      triggerFactors: [],
      aiExplanation: 'Absence of heavy bleeding, clotting, or chronic pelvic fullness places you in a low risk index for symptomatic uterine fibroid growths.',
      aiRecommendations: [
        'Monitor monthly flow duration and keep tracking symptoms.',
        'Maintain a balanced anti-inflammatory diet rich in green fiber.'
      ],
      featureImportance: [
        { factor: 'Flow Clotting', contribution: 8, direction: 'decreases_risk', description: 'Absence is positive' },
        { factor: 'Pelvic Fullness', contribution: 7, direction: 'decreases_risk', description: 'Low pressure indicators' }
      ],
      confidence: 0.88,
      modelVersion: 'Local-Rules-v1',
      provider: 'Local Fallback',
      createdAt: new Date('2026-03-18')
    });

    // 5. Seed Water Logs (in HealthJournal)
    console.log('[Seeder] Seeding water logs in journal...');
    const journalLogs = [
      { date: new Date('2026-06-14'), water: 1750, entry: 'Did 30 min yoga. Drank mostly warm herbal tea. Felt stable.' },
      { date: new Date('2026-06-15'), water: 2000, entry: 'Busy work day. Logged 2L water. Ate leafy green salad for lunch.' },
      { date: new Date('2026-06-16'), water: 2250, entry: 'Slept 8 hours. Felt rested. Hydrated consistently.' },
      { date: new Date('2026-06-17'), water: 1500, entry: 'A bit sluggish in the afternoon. Need to increase water targets.' },
      { date: new Date('2026-06-18'), water: 2000, entry: 'Completed cardio walk. Drank 2L water. Good energy.' }
    ];

    for (const log of journalLogs) {
      await HealthJournal.create({
        userId: user._id,
        date: log.date,
        entry: log.entry,
        tags: ['diet', 'general'],
        mood: 7,
        energyLevel: 6,
        sleepHours: 7.5,
        waterIntake: log.water,
        aiSummary: `User logged ${log.water}ml water and daily wellness reflections.`
      });
    }

    // 6. Seed Activity Logs
    console.log('[Seeder] Seeding activity logs...');
    const activities = [
      { date: new Date('2026-06-14'), type: 'yoga', mins: 30, cals: 120, notes: 'Restorative yoga flow for stress reduction.' },
      { date: new Date('2026-06-15'), type: 'walking', mins: 25, cals: 110, notes: 'Brisk outdoor walk during lunch break.' },
      { date: new Date('2026-06-16'), type: 'yoga', mins: 40, cals: 160, notes: 'Follicular stretch flow.' },
      { date: new Date('2026-06-17'), type: 'cycling', mins: 20, cals: 150, notes: 'Stationary cycling at moderate resistance.' },
      { date: new Date('2026-06-18'), type: 'walking', mins: 30, cals: 130, notes: 'Grounding walk after dinner.' }
    ];

    for (const act of activities) {
      await ActivityLog.create({
        userId: user._id,
        date: act.date,
        activityType: act.type,
        durationMinutes: act.mins,
        caloriesBurned: act.cals,
        notes: act.notes
      });
    }

    // 7. Seed Chat History
    console.log('[Seeder] Seeding chatbot logs...');
    const session = await ChatSession.create({
      userId: user._id,
      title: 'PCOS symptoms discussion'
    });

    const chatMessages = [
      { role: 'user', content: 'What are the main symptoms of PCOS?' },
      { role: 'assistant', content: 'Polycystic Ovary Syndrome (PCOS) commonly presents with irregular or absent periods, clinical signs of elevated male hormones (such as facial hair growth and acne), and weight gain or insulin resistance. Early screening helps create helpful wellness targets.' },
      { role: 'user', content: 'Can diet help manage these symptoms?' },
      { role: 'assistant', content: 'Yes, diet plays a central role. Adopting a low-glycemic index (GI) diet containing complex fibers, lean proteins, and healthy fats helps stabilize blood glucose and insulin levels, directly lowering ovarian androgen output.' }
    ];

    for (const msg of chatMessages) {
      await ChatMessage.create({
        sessionId: session._id,
        userId: user._id,
        role: msg.role,
        content: msg.content
      });
    }

    // 8. Seed Nutrition Plan
    console.log('[Seeder] Seeding nutrition plan...');
    await NutritionPlan.create({
      userId: user._id,
      planType: 'Low-GI Hormonal Sync Plan',
      dailyCaloriesTarget: 1850,
      meals: {
        breakfast: {
          name: 'Avocado Egg Mash & Berry Bowl',
          calories: 420,
          macros: { protein: 22, carbs: 18, fat: 28 },
          items: ['2 eggs poached', 'Half avocado mashed', '1 cup organic blueberries'],
          imageUrl: 'https://images.unsplash.com/photo-1518635017498-87f514b751ba?w=400&q=70&fit=crop'
        },
        lunch: {
          name: 'Sesame Salmon Quinoa Salad',
          calories: 550,
          macros: { protein: 42, carbs: 35, fat: 26 },
          items: ['150g grilled salmon', '1 cup cooked quinoa', 'Unlimited leafy greens, olive oil'],
          imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&q=70&fit=crop'
        },
        dinner: {
          name: 'Tempeh Stir-fry with Cruciferous Mix',
          calories: 480,
          macros: { protein: 32, carbs: 28, fat: 18 },
          items: ['150g organic tempeh', 'Broccoli florets, cauliflower rice', 'Ginger coconut-aminos glaze'],
          imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400&q=70&fit=crop'
        },
        snacks: {
          name: 'Brazil Nut & Seed Mix',
          calories: 400,
          macros: { protein: 12, carbs: 10, fat: 34 },
          items: ['3 Brazil nuts (high selenium)', '15g raw pumpkin seeds', 'Unsweetened almond milk'],
          imageUrl: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d96?w=400&q=70&fit=crop'
        }
      },
      aiGenerated: true
    });

    // 9. Seed Fitness Plan
    console.log('[Seeder] Seeding fitness schedule...');
    await FitnessPlan.create({
      userId: user._id,
      planName: 'Endocrine Flow & Resistance Schedule',
      focusArea: 'PCOS & Metabolic Regulation',
      durationWeeks: 4,
      schedule: [
        {
          day: 'Monday',
          workoutName: 'Gentle Cardio & Resistance',
          durationMinutes: 30,
          difficulty: 'beginner',
          exercises: [
            { name: 'Brisk Warm-up Walk', setsReps: '5 minutes', isComplete: true },
            { name: 'Bodyweight Squats', setsReps: '3 sets of 12 reps', isComplete: true },
            { name: 'Wall Pushups', setsReps: '3 sets of 10 reps', isComplete: true }
          ]
        },
        {
          day: 'Tuesday',
          workoutName: 'Hormonal Alignment Yoga',
          durationMinutes: 20,
          difficulty: 'beginner',
          exercises: [
            { name: 'Butterfly Pose', setsReps: '5 minutes', isComplete: true },
            { name: 'Bridge Pose (Flow)', setsReps: '5 minutes', isComplete: true },
            { name: 'Legs Up the Wall', setsReps: '10 minutes', isComplete: false }
          ]
        },
        {
          day: 'Wednesday',
          workoutName: 'Active Recovery Walk',
          durationMinutes: 30,
          difficulty: 'beginner',
          exercises: [
            { name: 'Outdoor Brisk Walk', setsReps: '30 minutes', isComplete: false }
          ]
        },
        {
          day: 'Thursday',
          workoutName: 'Rest Day / Adrenal Recovery',
          durationMinutes: 0,
          difficulty: 'beginner',
          exercises: []
        },
        {
          day: 'Friday',
          workoutName: 'Lower Body Strength',
          durationMinutes: 35,
          difficulty: 'intermediate',
          exercises: [
            { name: 'Goblet Squats', setsReps: '3 sets of 10 reps', isComplete: false },
            { name: 'Glute Bridges', setsReps: '3 sets of 15 reps', isComplete: false }
          ]
        },
        {
          day: 'Saturday',
          workoutName: 'Adrenal Restorative Yoga',
          durationMinutes: 25,
          difficulty: 'beginner',
          exercises: [
            { name: 'Child\'s Pose', setsReps: '8 minutes', isComplete: false },
            { name: 'Reclined Bound Angle', setsReps: '10 minutes', isComplete: false }
          ]
        },
        {
          day: 'Sunday',
          workoutName: 'Rest & Stretch Day',
          durationMinutes: 15,
          difficulty: 'beginner',
          exercises: [
            { name: 'Cat-Cow stretch', setsReps: '5 minutes', isComplete: false }
          ]
        }
      ],
      aiGenerated: true
    });

    // 10. Seed 5 Blog Posts (One per disease category)
    console.log('[Seeder] Seeding 5 blog posts...');
    const blogsData = [
      {
        title: 'Nutritional Keys to Managing PCOS Insulin Resistance',
        slug: 'managing-pcos-insulin-resistance',
        excerpt: 'Understand why insulin drives ovarian androgen production and how a low-GI breakfast format can restore ovulatory balance.',
        category: 'PCOS',
        tags: ['PCOS', 'Insulin', 'Diet'],
        readTimeMinutes: 5,
        content: `<h2>The Insulin-Ovary Connection</h2>\n<p>Insulin resistance is a primary pathophysiological driver in over 70% of Polycystic Ovary Syndrome (PCOS) cases. When cells become resistant to insulin, the pancreas compensates by secreting higher levels. This excess insulin acts directly on the ovaries, stimulating the excess production of male hormones (androgens) like testosterone.</p>\n<h2>Why a Low-GI Diet Works</h2>\n<p>To reduce insulin spikes, prioritizing low-glycemic index (GI) foods is crucial. These carbohydrates break down slowly, releasing glucose gradually into the bloodstream:</p>\n<ul>\n<li><strong>Complex Fibers:</strong> Quinoa, wild rice, and legumes instead of white bread or refined cereals.</li>\n<li><strong>Anti-inflammatory Fats:</strong> Avocados, pumpkin seeds, and extra virgin olive oil to support follicle wellness.</li>\n<li><strong>Protein-focused breakfast:</strong> Starting the day with eggs or organic tofu stabilizing glycemic lines for hours.</li>\n</ul>\n<h2>Actionable Lifestyle Targets</h2>\n<p>In addition to dietary modifications, 150 minutes of moderate strength training weekly increases insulin receptors in skeletal muscle, helping clear blood glucose naturally without pancretic strain.</p>`
      },
      {
        title: 'Thyroid Underproduction: Common Indicators of Hypothyroidism',
        slug: 'thyroid-underproduction-hypothyroidism',
        excerpt: 'Chronic fatigue, cold intolerance, and sudden weight gain are classic thyroid distress signals. Learn when to check your TSH panel.',
        category: 'THYROID',
        tags: ['Thyroid', 'Fatigue', 'Metabolism'],
        readTimeMinutes: 6,
        content: `<h2>Understanding Hypothyroidism</h2>\n<p>The thyroid gland is the command center for your systemic metabolism. In hypothyroidism, the gland underproduces essential hormones (T3 and T4), slowing down every cellular process in your body.</p>\n<h2>Primary Diagnostic Warnings</h2>\n<p>Patients with sluggish thyroid activity typically report a constellation of symptoms:</p>\n<ul>\n<li><strong>Lethargy & Fatigue:</strong> Waking up tired even after 8-9 hours of sleep.</li>\n<li><strong>Cold Intolerance:</strong> Feeling cold when others are comfortable, caused by lowered metabolic heat generation.</li>\n<li><strong>Unexplained Weight Shifts:</strong> Sudden weight accumulation despite constant calorie intake.</li>\n<li><strong>Dry Skin & Hair Loss:</strong> Lowered cellular turnover leading to brittle hair and dry epidermal patches.</li>\n</ul>\n<h2>When to Request a Lab Test</h2>\n<p>A standard serum blood panel measuring TSH (Thyroid Stimulating Hormone), Free T4, and Free T3 is required. TSH levels above 4.5 mIU/L indicate that the pituitary gland is working overtime to stimulate the underactive thyroid.</p>`
      },
      {
        title: 'Uterine Fibroids: Heavy Bleeding and Pelvic Fullness',
        slug: 'uterine-fibroids-heavy-bleeding-fullness',
        excerpt: 'Leiomyomas affect up to 70% of women by age 50. Learn to differentiate normal period flow from fibroid cramping indicators.',
        category: 'FIBROIDS',
        tags: ['Fibroids', 'Flow', 'Cramping'],
        readTimeMinutes: 5,
        content: `<h2>What are Uterine Fibroids?</h2>\n<p>Uterine fibroids (leiomyomas) are benign muscular tumors that grow in or on the uterine wall. While non-cancerous, they can cause significant bleeding, pelvic pain, and pressure complications depending on their size and location.</p>\n<h2>Common Symptom Profiles</h2>\n<p>Many fibroids are asymptomatic, but when symptomatic, they present as:</p>\n<ul>\n<li><strong>Menorrhagia:</strong> Abnormally heavy menstrual bleeding, often containing large blood clots.</li>\n<li><strong>Pelvic Fullness:</strong> A feeling of bloating, heaviness, or constant abdominal pressure.</li>\n<li><strong>Bladder Compression:</strong> Frequent urination caused by the physical growth pressing against the bladder wall.</li>\n</ul>\n<h2>Clinical Actions & Support</h2>\n<p>A transvaginal ultrasound or pelvic MRI is the standard screening tool. Consuming iron-rich foods (lean red meats, spinach, lentils) helps prevent anemia caused by chronic heavy bleeding, while warm compresses soothe local pelvic cramps.</p>`
      },
      {
        title: 'Endometriosis: Managing Chronic Pain and Pelvic Discomfort',
        slug: 'managing-endometriosis-chronic-pain',
        excerpt: 'Severe dysmenorrhea is not normal. Understand how endometrial-like lesions trigger localized inflammatory pelvic pain.',
        category: 'ENDOMETRIOSIS',
        tags: ['Endometriosis', 'Pain', 'Dysmenorrhea'],
        readTimeMinutes: 7,
        content: `<h2>The Pathology of Endometriosis</h2>\n<p>Endometriosis occurs when tissue resembling the lining of the uterus (endometrium) grows outside the uterine cavity—most commonly on the ovaries, fallopian tubes, and pelvic peritoneum. Like normal endometrium, this tissue responds to hormonal cycle shifts, bleeding internally every month without a drainage route, triggering chronic inflammation and scar tissue.</p>\n<h2>Recognizing the Warnings</h2>\n<p>Severe period pain that forces you to miss work or school is a primary clinical warning indicator. Key symptoms include:</p>\n<ul>\n<li><strong>Dysmenorrhea:</strong> Excruciating menstrual cramps that resist standard over-the-counter painkillers.</li>\n<li><strong>Dyspareunia:</strong> Pain during or after sexual intercourse.</li>\n<li><strong>Chronic Pelvic Pain:</strong> Dull, constant pelvic aches outside of the menstrual flow.</li>\n</ul>\n<h2>Anti-inflammatory Management</h2>\n<p>Adopting an anti-inflammatory diet high in omega-3 fatty acids (flaxseeds, walnuts) and antioxidants helps curb systemic prostaglandin surges. Consultation with a laparoscopic specialist is recommended to discuss screening options.</p>`
      },
      {
        title: 'Postmenopausal Bleeding: Key Indicator for Endometrial Cancer',
        slug: 'postmenopausal-bleeding-endometrial-cancer',
        excerpt: 'Any bleeding after menopause, even minor spotting, is abnormal. Learn why early-stage detection yields excellent outcomes.',
        category: 'ENDOMETRIAL',
        tags: ['Cancer', 'Menopause', 'Bleeding'],
        readTimeMinutes: 5,
        content: `<h2>Why Postmenopausal Bleeding is Critical</h2>\n<p>Postmenopausal bleeding (PMB)—defined as any vaginal bleeding or spotting occurring 12 months or more after your final period—is considered abnormal and requires immediate clinical evaluation. In up to 10% of cases, PMB is a warning sign of endometrial hyperplasia (thickening) or endometrial cancer.</p>\n<h2>Co-Morbid Risk Factors</h2>\n<p>Certain conditions increase the risk of developing endometrial cell mutations:</p>\n<ul>\n<li><strong>Unopposed Estrogen:</strong> Hormone replacement therapy without balancing progesterone.</li>\n<li><strong>Metabolic Syndrome:</strong> Obesity and type-2 diabetes increase circulating estrogen ratios.</li>\n<li><strong>Age:</strong> Most commonly screened in women over 55.</li>\n</ul>\n<h2>Diagnostic Next Steps</h2>\n<p>A transvaginal ultrasound is performed to evaluate endometrial thickness. An endometrial thickness of less than 4mm is highly reassuring, while thicker tissue requires an endometrial biopsy to rule out cell abnormalities. Early-stage detection yields exceptionally high survival rates.</p>`
      }
    ];

    for (const blog of blogsData) {
      await Blog.create({
        authorId: user._id,
        title: blog.title,
        slug: blog.slug,
        excerpt: blog.excerpt,
        content: blog.content,
        category: blog.category,
        tags: blog.tags,
        isPublished: true,
        readTimeMinutes: blog.readTimeMinutes,
        views: Math.floor(Math.random() * 200) + 50,
        coverImageUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&q=80&fit=crop'
      });
    }

    console.log('[Seeder] Successfully seeded all Jane Doe logs, chat session, and 5 blogs.');
    process.exit(0);
  } catch (err) {
    console.error('[Seeder] Error during seeding:', err.message);
    process.exit(1);
  }
};

runSeeder();
