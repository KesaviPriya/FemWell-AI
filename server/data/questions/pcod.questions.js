export const pcodQuestions = [
  {
    id: 'cycle_delay',
    questionText: 'Do your periods typically get delayed by a few days to a week?',
    type: 'single',
    options: ['No, they are regular', 'Occasionally delayed by 3–7 days', 'Frequently delayed by 10 or more days'],
    weight: 8,
    tooltip: 'Mild menstrual delays are common in PCOD, often corrected through lifestyle modifications.'
  },
  {
    id: 'cycle_tracking',
    questionText: 'How many periods did you experience in the past 12 months?',
    type: 'single',
    options: ['11–12 periods', '9–10 periods', 'Fewer than 8 periods'],
    weight: 8,
    tooltip: 'A slightly reduced number of periods per year reflects minor ovulatory delays.'
  },
  {
    id: 'fast_food_frequency',
    questionText: 'How many times a week do you eat fast food, junk food, or high-sugar desserts?',
    type: 'single',
    options: ['Rarely / Less than once', '1–3 times a week', '4 or more times a week'],
    weight: 7,
    tooltip: 'High consumption of processed fats and sugars triggers hormonal variations in PCOD.'
  },
  {
    id: 'exercise_habit',
    questionText: 'Describe your weekly physical activity level:',
    type: 'single',
    options: ['Active (3+ hours exercise/week)', 'Moderately active (1–2 hours/week)', 'Sedentary (mostly sitting, little exercise)'],
    weight: 7,
    tooltip: 'Physical inactivity is a key lifestyle trigger for ovarian follicular changes in PCOD.'
  },
  {
    id: 'water_intake',
    questionText: 'How much water do you drink daily on average?',
    type: 'single',
    options: ['More than 2 liters', '1–2 liters', 'Less than 1 liter'],
    weight: 5,
    tooltip: 'Hydration supports toxic metabolic waste clearance and blood volume regulation.'
  },
  {
    id: 'sleep_hours',
    questionText: 'How many hours of restful sleep do you average per night?',
    type: 'single',
    options: ['7–9 hours', '5–6 hours', 'Fewer than 5 hours'],
    weight: 6,
    tooltip: 'Inadequate sleep raises cortisol and alters insulin sensitivity, triggering follicular issues.'
  },
  {
    id: 'stress_sources',
    questionText: 'Rate your daily academic, work, or lifestyle stress on a scale of 1 to 10:',
    type: 'slider',
    options: [],
    weight: 6,
    tooltip: 'Stress increases endocrine cortisol, which directly inhibits normal ovulation cycles.'
  },
  {
    id: 'mild_weight',
    questionText: 'Have you noticed a gradual weight increase that seems difficult to reverse?',
    type: 'single',
    options: ['No', 'Yes, mild increase (2-5 kg)', 'Yes, significant weight gain (>5 kg)'],
    weight: 7,
    tooltip: 'Slow metabolic changes can trigger weight changes in lifestyle-driven PCOD.'
  },
  {
    id: 'facial_bloating',
    questionText: 'Do you regularly notice puffiness or bloating in your face or abdominal area?',
    type: 'single',
    options: ['No', 'Sometimes (especially before periods)', 'Yes, constantly'],
    weight: 5,
    tooltip: 'Water retention and facial puffiness are common secondary markers of progesterone deficiency.'
  },
  {
    id: 'mild_acne',
    questionText: 'Do you experience acne flare-ups, particularly around your jawline or chin?',
    type: 'single',
    options: ['No / Normal skin', 'Mild breakouts before periods', 'Persistent acne throughout the month'],
    weight: 6,
    tooltip: 'Jawline breakouts indicate minor androgen flares and sebum overproduction.'
  },
  {
    id: 'mild_hairfall',
    questionText: 'Have you noticed an increase in hair fall or scalp thinning recently?',
    type: 'single',
    options: ['No', 'Yes, moderate hair fall', 'Yes, severe hair loss'],
    weight: 6,
    tooltip: 'Hormonal variations can lead to temporary hair thinning (telogen effluvium) or mild androgenic shedding.'
  },
  {
    id: 'dietary_fiber',
    questionText: 'Do you consume daily portions of fresh fruits, vegetables, and whole grains?',
    type: 'single',
    options: ['Yes, every meal', 'Sometimes / Occasionally', 'Rarely'],
    weight: 6,
    tooltip: 'Low-fiber diets fail to bind excess estrogen, leading to hormone recycle loops.'
  },
  {
    id: 'mid_day_fatigue',
    questionText: 'Do you experience sudden energy crashes, especially in the afternoon or after meals?',
    type: 'single',
    options: ['No, stable energy', 'Sometimes', 'Yes, almost daily energy crashes'],
    weight: 6,
    tooltip: 'Energy crashes suggest blood glucose spikes followed by reactive insulin drops.'
  },
  {
    id: 'ultrasound_follicles',
    questionText: 'Have you had an ultrasound showing mildly increased follicle count in either ovary?',
    type: 'single',
    options: ['No / Never checked', 'No, ovaries were normal', 'Yes, mildly polycystic ovaries indicated'],
    weight: 8,
    tooltip: 'An ultrasound showing immature eggs (follicles) arranged like a necklace is characteristic of PCOD.'
  },
  {
    id: 'caffeine_intake',
    questionText: 'How many cups of coffee, tea, or soda do you consume daily?',
    type: 'single',
    options: ['0–1 cups', '2–3 cups', '4 or more cups'],
    weight: 5,
    tooltip: 'Excessive caffeine can overstimulate adrenal pathways, increasing stress hormones.'
  }
];

export default pcodQuestions;
