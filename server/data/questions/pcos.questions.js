export const pcosQuestions = [
  {
    id: 'cycle_regularity',
    questionText: 'How regular are your menstrual cycles?',
    type: 'single',
    options: ['Very Regular', 'Sometimes Irregular', 'Highly Irregular / Absent'],
    weight: 9,
    tooltip: 'Irregular cycles (fewer than 9 periods a year or cycles longer than 35 days) are key signs of anovulation.'
  },
  {
    id: 'cycle_length',
    questionText: 'What is your typical cycle length (first day of one period to first day of next)?',
    type: 'single',
    options: ['Under 21 days', '21–35 days', '36–45 days', 'More than 45 days / Missing for months'],
    weight: 8,
    tooltip: 'Cycles longer than 35 days are common indicators of hormonal imbalance in PCOS.'
  },
  {
    id: 'hirsutism',
    questionText: 'Do you experience excess hair growth on your face, chest, or stomach?',
    type: 'single',
    options: ['None / Normal', 'Mild', 'Moderate / Severe'],
    weight: 8,
    tooltip: 'Excess terminal hair growth (hirsutism) in male-pattern areas points to hyperandrogenism.'
  },
  {
    id: 'acne',
    questionText: 'How would you describe your current acne symptoms?',
    type: 'single',
    options: ['None / Occasional', 'Mild and localized', 'Severe, cystic, or resistant to standard treatment'],
    weight: 7,
    tooltip: 'Persistent, adult, or cystic acne along the jawline is frequently driven by high androgen levels.'
  },
  {
    id: 'hair_loss',
    questionText: 'Are you noticing thinning hair on your scalp or male-pattern baldness?',
    type: 'single',
    options: ['No', 'Mild thinning', 'Significant hair loss / Male-pattern recession'],
    weight: 6,
    tooltip: 'Androgenetic alopecia causes thinning on the crown of the head due to high dihydrotestosterone (DHT).'
  },
  {
    id: 'weight_gain',
    questionText: 'Have you experienced unexplained weight gain or difficulty losing weight?',
    type: 'single',
    options: ['No', 'Yes, gradual gain', 'Yes, rapid gain and extremely difficult to lose'],
    weight: 8,
    tooltip: 'Metabolic changes in PCOS, often driven by insulin resistance, make weight control harder.'
  },
  {
    id: 'skin_changes',
    questionText: 'Do you have velvet-like, darkened patches of skin around your neck, armpits, or groin?',
    type: 'single',
    options: ['No', 'Yes, mild', 'Yes, prominent'],
    weight: 8,
    tooltip: 'Acanthosis nigricans is a physical manifestation of high insulin levels stimulating epidermal growth.'
  },
  {
    id: 'ultrasound_cysts',
    questionText: 'Have you ever had an ultrasound showing polycystic ovaries (multiple small follicles)?',
    type: 'single',
    options: ['No / Never checked', 'No, ultrasound was normal', 'Yes, confirmed multiple small cysts'],
    weight: 9,
    tooltip: 'Ultrasound showing an enlarged ovary with 12 or more follicles is one of the Rotterdam criteria.'
  },
  {
    id: 'insulin_resistance',
    questionText: 'Have you been diagnosed with insulin resistance, prediabetes, or type 2 diabetes?',
    type: 'single',
    options: ['No', 'Yes, prediabetes', 'Yes, insulin resistance / Type 2 diabetes'],
    weight: 9,
    tooltip: 'Up to 70% of women with PCOS have insulin resistance, affecting glucose metabolism.'
  },
  {
    id: 'family_history',
    questionText: 'Is there a family history of PCOS, type 2 diabetes, or hormonal issues in your immediate relatives?',
    type: 'single',
    options: ['No', 'Yes, one relative', 'Yes, multiple relatives'],
    weight: 7,
    tooltip: 'Genetics play a strong role in predisposing individuals to ovarian and metabolic dysfunction.'
  },
  {
    id: 'fertility_issues',
    questionText: 'Have you experienced difficulty conceiving or fertility concerns?',
    type: 'single',
    options: ['No / Not applicable', 'Yes, minor delay', 'Yes, persistent difficulty (>1 year)'],
    weight: 7,
    tooltip: 'PCOS is the leading cause of ovulatory infertility due to infrequent release of mature eggs.'
  },
  {
    id: 'fatigue',
    questionText: 'Rate your typical daily fatigue levels on a scale of 1 to 10:',
    type: 'slider',
    options: [],
    weight: 5,
    tooltip: 'Chronic fatigue can be tied to underlying thyroid levels, insulin fluctuations, or sleep disturbances.'
  },
  {
    id: 'sleep_quality',
    questionText: 'Do you experience snoring, gasping for air, or daytime sleepiness (sleep apnea symptoms)?',
    type: 'single',
    options: ['No', 'Occasionally', 'Yes, frequently'],
    weight: 6,
    tooltip: 'Obstructive sleep apnea is more prevalent in women with PCOS, linked to visceral adiposity.'
  },
  {
    id: 'mood_changes',
    questionText: 'Do you experience frequent mood swings, anxiety, or depression?',
    type: 'single',
    options: ['No / Normal variations', 'Mild / Periodic', 'Severe / Interferes with life'],
    weight: 5,
    tooltip: 'Hormonal fluctuations and metabolic stressors in PCOS are linked to elevated rates of anxiety.'
  },
  {
    id: 'pelvic_pain',
    questionText: 'Do you experience chronic pelvic pain outside of your menstrual periods?',
    type: 'single',
    options: ['No', 'Sometimes', 'Yes, chronic or severe'],
    weight: 5,
    tooltip: 'Although less common than in endometriosis, some women with cysts experience pelvic pressure.'
  },
  {
    id: 'heavy_bleeding',
    questionText: 'When you do get your period, is the flow excessively heavy or prolonged?',
    type: 'single',
    options: ['Normal', 'Moderately heavy', 'Extremely heavy with clotting / Exceeds 7 days'],
    weight: 7,
    tooltip: 'Infrequent periods lead to a thickened endometrial lining, causing heavy flow when bleeding occurs.'
  },
  {
    id: 'diet_profile',
    questionText: 'How often does your diet include refined sugars, white bread, or processed foods?',
    type: 'single',
    options: ['Rarely', 'A few times a week', 'Almost daily'],
    weight: 6,
    tooltip: 'High-glycemic diets exacerbate insulin spikes, worsen insulin resistance, and trigger ovarian androgens.'
  },
  {
    id: 'exercise_frequency',
    questionText: 'How many days a week do you perform at least 20 minutes of physical exercise?',
    type: 'single',
    options: ['3 or more days', '1–2 days', 'None'],
    weight: 6,
    tooltip: 'Sedentary lifestyles decrease muscular insulin sensitivity, worsening metabolic markers.'
  },
  {
    id: 'stress_level',
    questionText: 'Rate your general daily stress and anxiety levels on a scale of 1 to 10:',
    type: 'slider',
    options: [],
    weight: 5,
    tooltip: 'High stress increases adrenal androgen secretion (like DHEA-S), compounding ovarian imbalances.'
  },
  {
    id: 'high_bp',
    questionText: 'Do you have a history of high blood pressure or lipid anomalies (cholesterol)?',
    type: 'single',
    options: ['No', 'Borderline / History of cholesterol', 'Yes, diagnosed high blood pressure'],
    weight: 6,
    tooltip: 'Cardiovascular risk markers, including dyslipidemia, are more common in women with PCOS.'
  }
];

export default pcosQuestions;
