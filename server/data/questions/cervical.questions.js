export const cervicalQuestions = [
  {
    id: 'abnormal_bleeding',
    questionText: 'Do you experience abnormal vaginal bleeding between your menstrual periods?',
    type: 'single',
    options: ['No', 'Yes, mild spotting', 'Yes, frequent or heavy bleeding'],
    weight: 25,
    tooltip: 'Bleeding between periods or irregular cycles can be an early sign of cervical pathology.'
  },
  {
    id: 'bleeding_after_intercourse',
    questionText: 'Do you experience vaginal bleeding or spotting after sexual intercourse (postcoital bleeding)?',
    type: 'single',
    options: ['No', 'Occasionally (light spotting)', 'Yes, frequently'],
    weight: 20,
    tooltip: 'Postcoital bleeding is a classic symptom of cervical inflammation, polyps, or early lesions.'
  },
  {
    id: 'pelvic_pain',
    questionText: 'Do you suffer from persistent pelvic pain or lower back pain that is not tied to your period?',
    type: 'single',
    options: ['No', 'Occasionally / Mild', 'Yes, chronic or severe pain'],
    weight: 10,
    tooltip: 'Unexplained chronic pelvic discomfort warrants investigation as it can indicate advanced tissue anomalies.'
  },
  {
    id: 'unusual_discharge',
    questionText: 'Have you noticed any unusual vaginal discharge (e.g. watery, pale, pink, or foul-smelling)?',
    type: 'single',
    options: ['No / Normal', 'Yes, watery or slightly colored', 'Yes, persistent, heavy, or foul-smelling'],
    weight: 10,
    tooltip: 'Abnormal, persistent discharge is a common clinical indicator of cervical changes or infection.'
  },
  {
    id: 'hpv_positive',
    questionText: 'Have you ever tested positive for High-Risk HPV (Human Papillomavirus)?',
    type: 'single',
    options: ['No / Never tested positive', 'Yes, previously cleared', 'Yes, currently positive'],
    weight: 35,
    tooltip: 'High-risk HPV strains (such as 16 and 18) are the primary causative agents in over 95% of cervical cancers.'
  },
  {
    id: 'no_recent_screening',
    questionText: 'How long has it been since your last Pap smear or HPV co-test screening?',
    type: 'single',
    options: ['Within the last 3 years', '3 to 5 years ago', 'More than 5 years ago / Never screened'],
    weight: 20,
    tooltip: 'Regular Pap smears and HPV tests allow detection of pre-cancerous cells when they are 100% treatable.'
  },
  {
    id: 'smoking',
    questionText: 'Do you have a history of smoking tobacco products?',
    type: 'single',
    options: ['No / Never smoked', 'Former smoker', 'Yes, current smoker'],
    weight: 10,
    tooltip: 'Tobacco byproducts concentrate in cervical mucus, damaging cell DNA and doubling cervical cancer risk.'
  },
  {
    id: 'early_sexual_activity',
    questionText: 'Were you sexually active before the age of 18 (early age at first intercourse)?',
    type: 'single',
    options: ['No (became active at 18 or older)', 'Yes, active at 16–17', 'Yes, active under 16'],
    weight: 5,
    tooltip: 'Cervical cells are immature during adolescence, making them more susceptible to persistent HPV infection.'
  },
  {
    id: 'multiple_partners',
    questionText: 'Have you had multiple sexual partners over your lifetime?',
    type: 'single',
    options: ['0–1 partner', '2–4 partners', '5 or more partners'],
    weight: 5,
    tooltip: 'A higher number of lifetime sexual partners increases the statistical likelihood of exposure to HPV.'
  },
  {
    id: 'family_history',
    questionText: 'Is there a family history of cervical cancer in your immediate relatives (mother, sister)?',
    type: 'single',
    options: ['No', 'Yes, one relative', 'Yes, multiple relatives'],
    weight: 10,
    tooltip: 'Although HPV is the primary cause, genetic factors can affect immune clearance of the virus.'
  }
];

export default cervicalQuestions;
