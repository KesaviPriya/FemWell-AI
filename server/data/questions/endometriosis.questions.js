export const endometriosisQuestions = [
  {
    id: 'dysmenorrhea_score',
    questionText: 'Rate the severity of your pain during periods on a scale of 1 to 10:',
    type: 'slider',
    options: [],
    weight: 10,
    tooltip: 'Severe, debilitating period cramps (dysmenorrhea) are the hallmark symptom of endometriosis.'
  },
  {
    id: 'missed_activities',
    questionText: 'Do you miss work, school, or social activities due to severe period pain?',
    type: 'single',
    options: ['No', 'Occasionally (a few times a year)', 'Yes, almost every cycle'],
    weight: 9,
    tooltip: 'Pain that limits basic daily activities suggests pathological cramps rather than standard discomfort.'
  },
  {
    id: 'painkiller_use',
    questionText: 'How dependent are you on painkillers (NSAIDs/ibuprofen) to manage your cycle pain?',
    type: 'single',
    options: ['None / Normal use', 'Take standard doses periodically', 'Require prescription-strength or continuous doses'],
    weight: 8,
    tooltip: 'Reliance on heavy pain medications implies severe underlying inflammation.'
  },
  {
    id: 'chronic_pelvic_pain',
    questionText: 'Do you experience persistent pelvic pain outside of your menstrual cycle?',
    type: 'single',
    options: ['No', 'Sometimes', 'Yes, constant or chronic aching in the pelvis'],
    weight: 8,
    tooltip: 'Chronic pelvic pain can result from adhesions, scarring, or ectopic tissue infiltration.'
  },
  {
    id: 'deep_dyspareunia',
    questionText: 'Do you experience deep, aching pelvic pain during or after sexual intercourse?',
    type: 'single',
    options: ['No', 'Occasionally', 'Yes, frequently and painful'],
    weight: 8,
    tooltip: 'Deep dyspareunia is caused by stretching of scarred uterine ligaments or pelvic tissue.'
  },
  {
    id: 'painful_bowel_cyclic',
    questionText: 'Do you experience painful bowel movements specifically during your period?',
    type: 'single',
    options: ['No', 'Occasionally', 'Yes, painful or straining during period'],
    weight: 7,
    tooltip: 'Endometrial lesions on the bowel wall or pouch of Douglas swell during menstruation, causing pain.'
  },
  {
    id: 'painful_urination_cyclic',
    questionText: 'Do you experience pain or burning during urination during your period?',
    type: 'single',
    options: ['No', 'Occasionally', 'Yes, painful urination during period'],
    weight: 7,
    tooltip: 'Lesions on the bladder can cause cyclic inflammation, mimic UTIs, and cause pain.'
  },
  {
    id: 'cyclic_digestion',
    questionText: 'Do you experience cyclic diarrhea, constipation, or bloating during your period?',
    type: 'single',
    options: ['No', 'Mild changes', 'Yes, severe cyclic gastrointestinal issues'],
    weight: 7,
    tooltip: 'Gastrointestinal symptoms can mimic IBS but are tied to cyclic pelvic inflammation.'
  },
  {
    id: 'blood_cyclic',
    questionText: 'Have you noticed blood in your stool or urine during your period?',
    type: 'single',
    options: ['No', 'Occasionally / Spotting', 'Yes, visible blood'],
    weight: 9,
    tooltip: 'In rare cases, deep infiltrating endometriosis can penetrate the bowel or bladder lining.'
  },
  {
    id: 'endo_infertility',
    questionText: 'Have you experienced difficulty conceiving or persistent fertility challenges?',
    type: 'single',
    options: ['No / Not applicable', 'Yes, trying for less than 1 year', 'Yes, trying for more than 1 year'],
    weight: 8,
    tooltip: 'Up to 50% of women with endometriosis experience infertility due to adhesions or altered pelvic chemistry.'
  },
  {
    id: 'back_pain_cyclic',
    questionText: 'Do you suffer from lower back or upper leg pain that worsens during your period?',
    type: 'single',
    options: ['No', 'Occasionally', 'Yes, severe radiating back/leg pain'],
    weight: 6,
    tooltip: 'Lesions pressing on the sacral nerve plexus can cause radiating leg and back pain.'
  },
  {
    id: 'nausea_cyclic',
    questionText: 'Do you experience severe nausea, vomiting, or cold sweats due to intense period pain?',
    type: 'single',
    options: ['No', 'Occasionally', 'Yes, frequently during peak cramp days'],
    weight: 7,
    tooltip: 'Extreme pain triggers systemic responses, causing nausea and autonomic stimulation.'
  },
  {
    id: 'endo_belly',
    questionText: 'Do you experience severe abdominal swelling, often referred to as "endo belly"?',
    type: 'single',
    options: ['No', 'Mild bloating', 'Yes, severe swelling that makes clothing tight'],
    weight: 6,
    tooltip: 'Endo belly is caused by gas and fluid retention triggered by pelvic inflammation.'
  },
  {
    id: 'early_menarche',
    questionText: 'At what age did you experience your very first period?',
    type: 'single',
    options: ['Age 12 or older', 'Age 11', 'Age 10 or younger'],
    weight: 5,
    tooltip: 'Early onset of menstruation (menarche <11 years) increases lifetime estrogen exposure cycles.'
  },
  {
    id: 'short_cycles',
    questionText: 'Are your menstrual cycles typically short (fewer than 27 days)?',
    type: 'single',
    options: ['No (28 days or longer)', 'Borderline (27 days)', 'Yes (fewer than 27 days)'],
    weight: 6,
    tooltip: 'Shorter cycle lengths mean more frequent menstruation, increasing exposure risk.'
  },
  {
    id: 'long_period_endo',
    questionText: 'Do your periods typically last 7 or more days?',
    type: 'single',
    options: ['No', 'Occasionally', 'Yes, regularly 7 or more days'],
    weight: 6,
    tooltip: 'Prolonged menstrual bleeding increases the volume of retrograde flow.'
  },
  {
    id: 'family_history_endo',
    questionText: 'Do you have a mother or sister diagnosed with endometriosis?',
    type: 'single',
    options: ['No', 'Yes, one relative', 'Yes, multiple relatives'],
    weight: 8,
    tooltip: 'Having a first-degree relative with endometriosis increases personal risk by 7-10 times.'
  },
  {
    id: 'retrograde_flow',
    questionText: 'Do you have structural uterine anomalies (e.g. tilted uterus) or high cervix position?',
    type: 'single',
    options: ['No / Normal', 'Tilted uterus (retroverted)', 'Yes, other uterine anomalies confirmed'],
    weight: 5,
    tooltip: 'Anatomical variants can influence retrograde flow direction and drainage.'
  },
  {
    id: 'laparoscopy_history',
    questionText: 'Have you had a surgical laparoscopy to diagnose or treat pelvic lesions?',
    type: 'single',
    options: ['No', 'Yes, laparoscopy was negative', 'Yes, confirmed and treated endometriosis'],
    weight: 10,
    tooltip: 'Laparoscopy with biopsy is the gold standard for definitive diagnosis.'
  },
  {
    id: 'fatigue_cyclic',
    questionText: 'Does your fatigue noticeably spike during your menstrual period?',
    type: 'single',
    options: ['No', 'Mild increase', 'Yes, completely wiped out during period'],
    weight: 6,
    tooltip: 'The body expends high energy fighting the inflammatory response from active lesions.'
  }
];

export default endometriosisQuestions;
