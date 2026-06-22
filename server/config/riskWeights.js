/**
 * Clinical Symptom Weight Matrix and Diagnostic Citations.
 * Aligns with international medical standards:
 * - PCOS: Rotterdam Criteria (2003)
 * - Thyroid: American Thyroid Association (ATA) Guidelines
 * - Fibroids: ACOG Clinical Practice Guidelines
 * - Endometriosis: ESHRE Guidelines on Endometriosis
 */

export const CLINICAL_WEIGHT_MATRIX = {
  PCOS: {
    citation: 'Rotterdam Criteria (2003) - Diagnostic requires at least two of: oligo/anovulation, clinical/biochemical hyperandrogenism, polycystic ovaries on ultrasound.',
    symptoms: [
      { id: 'cycle_regularity', label: 'Oligo/Anovulation (Absent/Delayed cycles)', weight: 10 },
      { id: 'hirsutism', label: 'Hirsutism (Excess facial/body hair)', weight: 9 },
      { id: 'acne', label: 'Persistent Adult Acne', weight: 8 },
      { id: 'hair_loss', label: 'Male-pattern Hair Thinning', weight: 7 },
      { id: 'weight_gain', label: 'Unexplained Weight Gain / Insulin Resistance resistance', weight: 8 },
      { id: 'ultrasound_cysts', label: 'Ovarian Cysts on Ultrasound', weight: 10 }
    ]
  },
  PCOD: {
    citation: 'Clinical consensus - lifestyle-driven ovarian dysfunction causing mild cycle delays without severe systemic metabolic syndrome.',
    symptoms: [
      { id: 'cycle_delay', label: 'Occasional cycle delays (3-7 days)', weight: 8 },
      { id: 'stress_levels', label: 'High stress or cortisol parameters', weight: 7 },
      { id: 'poor_diet', label: 'Refined sugar / High-GI diet reliance', weight: 6 },
      { id: 'mild_acne', label: 'Occasional inflammatory breakouts', weight: 5 }
    ]
  },
  HYPOTHYROIDISM: {
    citation: 'American Thyroid Association (ATA) Guidelines - Evaluates primary thyroid gland failure (underproduction of T3/T4 hormones).',
    symptoms: [
      { id: 'fatigue_level', label: 'Chronic fatigue or lethargy', weight: 9 },
      { id: 'cold_intolerance', label: 'Intolerance to cold temperatures', weight: 8 },
      { id: 'weight_gain', label: 'Sudden weight gain with poor appetite', weight: 8 },
      { id: 'dry_skin', label: 'Dry skin and brittle hair/nails', weight: 6 },
      { id: 'constipation', label: 'Sluggish digestion / Constipation', weight: 6 },
      { id: 'tsh_levels', label: 'Elevated TSH levels (> 4.5 mIU/L)', weight: 10 }
    ]
  },
  HYPERTHYROIDISM: {
    citation: 'American Thyroid Association (ATA) Guidelines - Evaluates overactive thyroid production (thyrotoxicosis).',
    symptoms: [
      { id: 'heart_rate', label: 'Rapid heart rate / Palpitations', weight: 10 },
      { id: 'weight_loss', label: 'Sudden weight loss despite high calorie intake', weight: 9 },
      { id: 'heat_intolerance', label: 'Excessive sweating and heat sensitivity', weight: 8 },
      { id: 'tremors', label: 'Hand tremors or muscle weakness', weight: 7 },
      { id: 'anxiety_sleep', label: 'Insomnia, irritability, and hyperactivity', weight: 7 }
    ]
  },
  UTERINE_FIBROIDS: {
    citation: 'ACOG Practice Bulletin No. 228 - Management of symptomatic uterine leiomyomas.',
    symptoms: [
      { id: 'heavy_bleeding_fib', label: 'Heavy periods with significant clotting', weight: 10 },
      { id: 'pelvic_pressure', label: 'Pelvic pressure or abdominal bloating', weight: 9 },
      { id: 'back_pain', label: 'Lower back aches or leg pain during flow', weight: 7 },
      { id: 'frequent_urination', label: 'Frequent urination due to bladder pressure', weight: 8 },
      { id: 'prolonged_flow', label: 'Period duration exceeding 7 consecutive days', weight: 8 }
    ]
  },
  ENDOMETRIOSIS: {
    citation: 'ESHRE Guideline (2022) - Diagnosis and management of endometriosis.',
    symptoms: [
      { id: 'dysmenorrhea_score', label: 'Severe painful periods interfering with daily life', weight: 10 },
      { id: 'dyspareunia', label: 'Pain during or after sexual intercourse', weight: 9 },
      { id: 'dysuria_dyschezia', label: 'Painful urination or bowel movements during flow', weight: 8 },
      { id: 'chronic_pelvic_pain', label: 'Non-menstrual chronic pelvic discomfort', weight: 8 }
    ]
  },
  ENDOMETRIAL_CANCER: {
    citation: 'ACOG Practice Bulletin No. 149 - Diagnosis of abnormal uterine bleeding in reproductive-aged and menopausal women.',
    symptoms: [
      { id: 'postmenopausal_bleeding', label: 'Postmenopausal spotting or bleeding (critical)', weight: 10 },
      { id: 'abnormal_discharge', label: 'Unusual watery or blood-streaked discharge', weight: 8 },
      { id: 'age_risk', label: 'Age 55 or older', weight: 7 },
      { id: 'obesity_diabetes', label: 'Co-morbid metabolic syndome (Obesity/Diabetes)', weight: 8 }
    ]
  },
  cervical: {
    name: "Cervical Cancer Risk",
    citation: "ACOG/WHO Cervical Cancer Screening Guidelines",
    symptoms: [
      { id: "abnormal_bleeding", label: "Abnormal Vaginal Bleeding", weight: 25 },
      { id: "bleeding_after_intercourse", label: "Bleeding After Intercourse", weight: 20 },
      { id: "pelvic_pain", label: "Pelvic Pain", weight: 10 },
      { id: "unusual_discharge", label: "Unusual Vaginal Discharge", weight: 10 }
    ],
    riskFactors: [
      { id: "hpv_positive", label: "HPV Positive Status", weight: 35 },
      { id: "no_recent_screening", label: "No Pap Smear in 3+ Years", weight: 20 },
      { id: "smoking", label: "Smoking History", weight: 10 },
      { id: "early_sexual_activity", label: "Early Age at First Intercourse", weight: 5 },
      { id: "multiple_partners", label: "Multiple Sexual Partners (lifetime)", weight: 5 }
    ],
    familyHistoryWeight: 10
  },
  // Family history weight reflects Lynch syndrome hereditary risk per NCCN guidelines — significantly higher than other conditions' family history weighting.
  endometrial: {
    name: "Endometrial Cancer Risk",
    citation: "NCCN/ACOG Endometrial Cancer Risk Guidelines",
    symptoms: [
      { id: "postmenopausal_bleeding", label: "Postmenopausal Bleeding", weight: 30 },
      { id: "abnormal_bleeding", label: "Abnormal Uterine Bleeding", weight: 20 },
      { id: "pelvic_pain", label: "Pelvic Pain", weight: 10 },
      { id: "unexplained_weight_loss", label: "Unexplained Weight Loss", weight: 10 }
    ],
    riskFactors: [
      { id: "obesity", label: "Obesity (BMI > 30)", weight: 20 },
      { id: "diabetes", label: "Type 2 Diabetes", weight: 15 },
      { id: "unopposed_estrogen", label: "Unopposed Estrogen Therapy", weight: 10 },
      { id: "late_menopause", label: "Late Menopause (after age 55)", weight: 8 },
      { id: "nulliparity", label: "Never Given Birth", weight: 7 }
    ],
    familyHistoryWeight: 20
  }
};

export default CLINICAL_WEIGHT_MATRIX;
