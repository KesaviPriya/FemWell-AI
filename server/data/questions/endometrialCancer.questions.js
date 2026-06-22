export const endometrialCancerQuestions = [
  {
    id: 'age_bracket',
    questionText: 'What is your current age?',
    type: 'single',
    options: ['Under 45', '45–54', '55 or older'],
    weight: 8,
    tooltip: 'Endometrial cancer risk rises significantly with age, with most cases diagnosed in women over 55.'
  },
  {
    id: 'menopause_status',
    questionText: 'Have you gone through menopause (no period for 12 consecutive months)?',
    type: 'single',
    options: ['No, still having cycles', 'Premenopausal transition (irregular cycles)', 'Yes, postmenopausal'],
    weight: 8,
    tooltip: 'Menopausal status changes the clinical interpretation of any vaginal bleeding.'
  },
  {
    id: 'postmenopausal_bleeding',
    questionText: 'If postmenopausal, have you experienced any vaginal bleeding, spotting, or pink discharge?',
    type: 'single',
    options: ['No / Not postmenopausal', 'Yes, light spotting once or twice', 'Yes, active bleeding or recurrent spotting'],
    weight: 10,
    tooltip: '⚠️ CRITICAL: Any postmenopausal bleeding is abnormal and must be evaluated immediately to rule out malignancy.'
  },
  {
    id: 'abnormal_spotting',
    questionText: 'If premenopausal, do you experience unusual spotting between periods or extremely irregular bleeding?',
    type: 'single',
    options: ['No', 'Occasionally', 'Yes, frequent intermenstrual spotting or heavy irregular bleeding'],
    weight: 8,
    tooltip: 'Irregular shedding can indicate endometrial hyperplasia, a precursor to endometrial cancer.'
  },
  {
    id: 'obesity_status',
    questionText: 'How would you describe your body weight status (weight in proportion to height)?',
    type: 'single',
    options: ['Normal weight', 'Overweight', 'Significantly overweight (Obese)'],
    weight: 9,
    tooltip: 'Adipose (fat) tissue converts other hormones into estrogen, increasing endometrial exposure.'
  },
  {
    id: 'diabetes_history',
    questionText: 'Do you have a history of prediabetes or type 2 diabetes?',
    type: 'single',
    options: ['No', 'Prediabetes / Borderline glucose', 'Yes, diagnosed diabetes'],
    weight: 8,
    tooltip: 'Diabetes and metabolic syndrome are independent risk factors for endometrial cancer.'
  },
  {
    id: 'pcos_history_cancer',
    questionText: 'Do you have a documented history of PCOS or chronic irregular periods?',
    type: 'single',
    options: ['No', 'Yes, PCOD', 'Yes, PCOS / chronic anovulation'],
    weight: 8,
    tooltip: 'Chronic lack of ovulation results in estrogen exposure without the protective counter-balance of progesterone.'
  },
  {
    id: 'pregnancy_history',
    questionText: 'Have you ever been pregnant?',
    type: 'single',
    options: ['Yes, one or more times', 'Yes, but miscarried / terminated', 'No, never been pregnant'],
    weight: 7,
    tooltip: 'Pregnancy provides high progesterone levels. Never having been pregnant (nulliparity) increases risk.'
  },
  {
    id: 'menopause_age',
    questionText: 'If postmenopausal, at what age did your periods fully stop?',
    type: 'single',
    options: ['Under 45 / Not postmenopausal', '45–51', '52 or older (late menopause)'],
    weight: 6,
    tooltip: 'Late menopause extends the duration of active estrogen cycles, increasing risk.'
  },
  {
    id: 'ert_therapy',
    questionText: 'Have you ever taken estrogen-only hormone replacement therapy (without progesterone)?',
    type: 'single',
    options: ['No', 'Yes, combination therapy', 'Yes, estrogen-only therapy'],
    weight: 9,
    tooltip: 'Unopposed estrogen stimulates endometrial growth, increasing cancer risks.'
  },
  {
    id: 'tamoxifen_use',
    questionText: 'Have you ever taken Tamoxifen (often prescribed for breast cancer)?',
    type: 'single',
    options: ['No', 'Yes, for less than 2 years', 'Yes, for 2 or more years'],
    weight: 8,
    tooltip: 'Tamoxifen behaves like estrogen in the uterus, promoting endometrial lining thickening.'
  },
  {
    id: 'lynch_syndrome',
    questionText: 'Is there a family history of Lynch syndrome, colon cancer, or uterine cancer?',
    type: 'single',
    options: ['No', 'Yes, colon/rectal cancer in family', 'Yes, confirmed Lynch syndrome / uterine cancer in family'],
    weight: 8,
    tooltip: 'Lynch syndrome (HNPCC) is a genetic condition that raises the risk of endometrial cancer by up to 60%.'
  },
  {
    id: 'hypertension_cancer',
    questionText: 'Do you have diagnosed high blood pressure (hypertension)?',
    type: 'single',
    options: ['No', 'Borderline', 'Yes, taking medication'],
    weight: 6,
    tooltip: 'Hypertension is statistically linked with endometrial cancer as part of the metabolic triad.'
  },
  {
    id: 'estrogen_producing_tumor',
    questionText: 'Have you ever had an ovarian tumor (e.g. granulosa cell tumor)?',
    type: 'single',
    options: ['No', 'Not sure', 'Yes, confirmed'],
    weight: 8,
    tooltip: 'Certain ovarian tumors produce estrogen directly, stimulating the endometrial lining.'
  },
  {
    id: 'biopsy_history',
    questionText: 'Have you ever had an endometrial biopsy or dilation and curettage (D&C)?',
    type: 'single',
    options: ['No', 'Yes, normal findings', 'Yes, showing endometrial hyperplasia (thickening)'],
    weight: 9,
    tooltip: 'Endometrial hyperplasia is a pre-cancerous condition that requires monitoring.'
  }
];

export default endometrialCancerQuestions;
