export const fibroidsQuestions = [
  {
    id: 'heavy_bleeding_fib',
    questionText: 'Do you experience unusually heavy bleeding during your period (e.g. saturating pads hourly)?',
    type: 'single',
    options: ['No, normal flow', 'Yes, moderately heavy', 'Yes, extremely heavy flow requiring double products'],
    weight: 9,
    tooltip: 'Heavy menstrual bleeding (menorrhagia) is the most common symptom of uterine fibroids.'
  },
  {
    id: 'blood_clots',
    questionText: 'Do you notice large blood clots (size of a coin or larger) in your menstrual flow?',
    type: 'single',
    options: ['No', 'Occasionally (small clots)', 'Yes, frequently (large clots)'],
    weight: 8,
    tooltip: 'Clots occur when rapid uterine bleeding exceeds the body\'s natural anticoagulation mechanisms.'
  },
  {
    id: 'period_duration_fib',
    questionText: 'How many days does your menstrual bleeding typically last?',
    type: 'single',
    options: ['3–5 days', '6–7 days', 'More than 7 days of active bleeding'],
    weight: 8,
    tooltip: 'Prolonged bleeding (exceeding 7 days) is highly correlated with submucosal or intramural fibroids.'
  },
  {
    id: 'pelvic_pressure',
    questionText: 'Do you feel a constant sense of pressure, heaviness, or fullness in your lower abdomen?',
    type: 'single',
    options: ['No', 'Sometimes', 'Yes, constant feeling of bloating or pelvic fullness'],
    weight: 8,
    tooltip: 'Larger fibroids physically expand the uterus, creating pressure in the pelvic cavity.'
  },
  {
    id: 'frequent_urination',
    questionText: 'Do you experience an unusually frequent need to urinate, or difficulty emptying your bladder?',
    type: 'single',
    options: ['No', 'Occasionally', 'Yes, frequent urination or bladder pressure'],
    weight: 7,
    tooltip: 'Anterior fibroids can press directly against the urinary bladder, reducing its capacity.'
  },
  {
    id: 'constipation_fib',
    questionText: 'Do you experience chronic constipation or difficulty with bowel movements?',
    type: 'single',
    options: ['No', 'Occasionally', 'Yes, constant bowel pressure and straining'],
    weight: 7,
    tooltip: 'Posterior fibroids press backward against the rectum, impeding normal bowel passage.'
  },
  {
    id: 'dyspareunia_fib',
    questionText: 'Do you experience pain or deep discomfort during sexual intercourse?',
    type: 'single',
    options: ['No', 'Occasionally', 'Yes, frequent pain during intercourse'],
    weight: 7,
    tooltip: 'Fibroids located near the cervix or lower uterine segment can cause pain during penetration.'
  },
  {
    id: 'back_pain',
    questionText: 'Do you experience chronic lower back pain or radiating pain down your legs?',
    type: 'single',
    options: ['No', 'Occasionally', 'Yes, chronic lower back or leg pain'],
    weight: 6,
    tooltip: 'Large fibroids pressing on pelvic nerves can radiate pain down the back and thighs.'
  },
  {
    id: 'abdominal_enlargement',
    questionText: 'Have you noticed an increase in your waist size or a protrusion in your lower abdomen?',
    type: 'single',
    options: ['No', 'Yes, minor bloating', 'Yes, stomach looks enlarged or feels firm'],
    weight: 7,
    tooltip: 'Large fibroids can mimic pregnancy swelling, causing visible abdominal protrusion.'
  },
  {
    id: 'spotting_fib',
    questionText: 'Do you experience bleeding or spotting between your periods?',
    type: 'single',
    options: ['No', 'Occasionally', 'Yes, frequent intermenstrual spotting'],
    weight: 7,
    tooltip: 'Fibroids can disrupt the endometrial lining, causing spotting between cycles.'
  },
  {
    id: 'anemia_symptoms',
    questionText: 'Do you suffer from signs of anemia like dizziness, breathlessness, or cold extremities?',
    type: 'single',
    options: ['No', 'Occasionally', 'Yes, diagnosed iron-deficiency anemia'],
    weight: 8,
    tooltip: 'Chronic heavy blood loss depletes iron stores, reducing oxygen transport.'
  },
  {
    id: 'age_fib',
    questionText: 'What is your current age bracket?',
    type: 'single',
    options: ['Under 25', '25–35', '36–50', 'Postmenopausal (over 50)'],
    weight: 7,
    tooltip: 'Uterine fibroids are most common in women during their peak reproductive years (30–50).'
  },
  {
    id: 'family_history_fib',
    questionText: 'Has a close female relative (mother, sister) been diagnosed with uterine fibroids?',
    type: 'single',
    options: ['No', 'Yes, one relative', 'Yes, multiple relatives'],
    weight: 6,
    tooltip: 'A family history of fibroids increases a woman\'s personal risk by up to three times.'
  },
  {
    id: 'ultrasound_fib',
    questionText: 'Have you ever had an ultrasound confirming the presence of uterine fibroids?',
    type: 'single',
    options: ['No', 'Yes, confirmed small fibroid(s)', 'Yes, multiple or large fibroids confirmed'],
    weight: 9,
    tooltip: 'Transvaginal ultrasound is the primary imaging modality used to diagnose uterine fibroids.'
  },
  {
    id: 'hormone_therapy',
    questionText: 'Are you currently undergoing estrogen or progesterone hormone treatments?',
    type: 'single',
    options: ['No', 'Yes, oral contraceptives', 'Yes, hormone replacement therapy'],
    weight: 6,
    tooltip: 'Estrogen and progesterone stimulate fibroid cells; levels decrease naturally after menopause.'
  }
];

export default fibroidsQuestions;
