export const thyroidQuestions = [
  {
    id: 'fatigue_level',
    questionText: 'Rate your typical daily fatigue and energy levels on a scale of 1 to 10:',
    type: 'slider',
    options: [],
    weight: 8,
    tooltip: 'Severe, unremitting fatigue is a classic indicator of thyroid hormone deficiency (hypothyroidism).'
  },
  {
    id: 'cold_intolerance',
    questionText: 'Do you feel unusually cold, or have a lower tolerance to cold temperatures than people around you?',
    type: 'single',
    options: ['No', 'Sometimes / Mildly', 'Yes, frequently and severely'],
    weight: 7,
    tooltip: 'Hypothyroidism slows down basal metabolic rate, reducing thermogenesis (heat production).'
  },
  {
    id: 'heat_intolerance',
    questionText: 'Do you feel unusually hot, sweat excessively, or have a low tolerance to heat?',
    type: 'single',
    options: ['No', 'Sometimes / Mildly', 'Yes, frequently and severely'],
    weight: 7,
    tooltip: 'Hyperthyroidism increases core metabolic rates, resulting in heat sensitivity and sweating.'
  },
  {
    id: 'weight_variation',
    questionText: 'Have you experienced unexplained changes in your weight recently?',
    type: 'single',
    options: ['Stable weight', 'Weight gain (despite normal diet)', 'Weight loss (despite normal or increased diet)'],
    weight: 8,
    tooltip: 'Unexplained weight gain is associated with hypothyroidism; unexplained loss is associated with hyperthyroidism.'
  },
  {
    id: 'bowel_habits',
    questionText: 'Describe your typical bowel habits:',
    type: 'single',
    options: ['Normal', 'Frequent constipation / sluggish digestion', 'Frequent loose stools / hyperactive digestion'],
    weight: 7,
    tooltip: 'Thyroid hormones regulate gastrointestinal motility. Deficits cause constipation; excess causes diarrhea.'
  },
  {
    id: 'heart_rate',
    questionText: 'Do you experience a rapid heart rate, palpitations, or a pounding heart at rest?',
    type: 'single',
    options: ['No', 'Occasionally', 'Yes, frequently / resting rate feels fast'],
    weight: 8,
    tooltip: 'Tachycardia and palpitations are common indicators of excess thyroid hormones (hyperthyroidism).'
  },
  {
    id: 'skin_texture',
    questionText: 'Have you noticed changes in your skin (such as extreme dryness or thinness)?',
    type: 'single',
    options: ['No changes', 'Dry, rough, or scaling skin', 'Thin, unusually moist, or sweaty skin'],
    weight: 6,
    tooltip: 'Dry, scaling skin reflects sluggish cell turnover in hypothyroidism; thin, velvety skin reflects hyperthyroidism.'
  },
  {
    id: 'hair_changes',
    questionText: 'Are you experiencing dry, brittle hair or significant hair shedding?',
    type: 'single',
    options: ['No', 'Yes, hair is dry and shedding', 'Yes, hair is thinning and very fine'],
    weight: 6,
    tooltip: 'Both underactive and overactive thyroid levels can trigger hair follicle shedding and quality changes.'
  },
  {
    id: 'brain_fog',
    questionText: 'Do you experience persistent brain fog, memory lapses, or difficulty concentrating?',
    type: 'single',
    options: ['No', 'Yes, mild', 'Yes, severe and constant'],
    weight: 7,
    tooltip: 'Thyroid hormones support brain cell metabolism. Low levels cause cognitive slowing (brain fog).'
  },
  {
    id: 'voice_changes',
    questionText: 'Have you noticed hoarseness in your voice or throat pressure?',
    type: 'single',
    options: ['No', 'Yes, mild hoarseness', 'Yes, hoarse voice and pressure when swallowing'],
    weight: 7,
    tooltip: 'An enlarged thyroid gland (goiter) can press against the trachea and vocal cords.'
  },
  {
    id: 'neck_swelling',
    questionText: 'Do you have visible swelling in the front of your neck (throat area)?',
    type: 'single',
    options: ['No', 'Borderline / Feeling of fullness', 'Yes, visible swelling'],
    weight: 8,
    tooltip: 'Goiter is a swelling of the thyroid gland, indicating iodine deficiency, thyroiditis, or nodules.'
  },
  {
    id: 'muscle_aches',
    questionText: 'Do you suffer from frequent muscle cramps, joint pain, or limb stiffness?',
    type: 'single',
    options: ['No', 'Occasionally', 'Yes, frequently and painful'],
    weight: 5,
    tooltip: 'Muscle aches, stiffness, and joint pains are common musculoskeletal signs of hypothyroidism.'
  },
  {
    id: 'hand_tremors',
    questionText: 'Do you experience fine tremors or shaking in your hands or fingers?',
    type: 'single',
    options: ['No', 'Only when anxious', 'Yes, noticeable tremors at rest'],
    weight: 7,
    tooltip: 'Tremors are caused by heightened neuromuscular excitation in hyperthyroidism.'
  },
  {
    id: 'sleep_thyroid',
    questionText: 'How would you rate your recent sleep quality?',
    type: 'single',
    options: ['Good sleep', 'Hypersomnia (sleeping too much, still tired)', 'Insomnia (difficulty falling or staying asleep)'],
    weight: 6,
    tooltip: 'Hypothyroidism is linked to excessive sleepiness; hyperthyroidism triggers nighttime anxiety and insomnia.'
  },
  {
    id: 'menstrual_thyroid',
    questionText: 'Have you noticed changes in the flow or frequency of your periods?',
    type: 'single',
    options: ['No change', 'Periods are heavier or more frequent', 'Periods are lighter, shorter, or less frequent'],
    weight: 7,
    tooltip: 'Severe hypothyroidism causes heavy bleeding (menorrhagia); hyperthyroidism causes light or absent cycles.'
  },
  {
    id: 'family_thyroid',
    questionText: 'Is there a history of thyroid diseases or autoimmune disorders in your family?',
    type: 'single',
    options: ['No', 'Yes, one relative', 'Yes, multiple relatives'],
    weight: 6,
    tooltip: 'Thyroid disorders, especially autoimmune forms like Hashimoto\'s or Graves\', have high heritability.'
  },
  {
    id: 'tsh_history',
    questionText: 'Have you ever had a blood test indicating abnormal TSH levels?',
    type: 'single',
    options: ['No / Never tested', 'Yes, normal TSH', 'Yes, abnormal TSH (too high or too low)'],
    weight: 9,
    tooltip: 'TSH stands for Thyroid Stimulating Hormone. It is the gold-standard screening parameter.'
  },
  {
    id: 'thyroid_meds',
    questionText: 'Are you currently taking thyroid hormone replacement therapy (levothyroxine)?',
    type: 'single',
    options: ['No', 'Yes, but inconsistently', 'Yes, daily and monitored'],
    weight: 8,
    tooltip: 'Taking replacement therapy verifies prior diagnosis and requires periodic monitoring.'
  }
];

export default thyroidQuestions;
