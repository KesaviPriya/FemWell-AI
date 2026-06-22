/**
 * Clinical warning flag configuration per disease.
 * These flags identify dangerous combinations of symptoms that require urgent medical attention.
 */
export const RED_FLAGS_CONFIG = {
  PCOS: [
    {
      symptoms: ['pelvic_pain', 'heavy_bleeding'],
      message: 'Severe pelvic pain combined with extremely heavy or prolonged bleeding may indicate an ovarian cyst rupture or severe hemorrhage. Please seek immediate medical evaluation.',
      severity: 'critical'
    }
  ],
  PCOD: [
    {
      symptoms: ['cycle_delay', 'mild_acne'],
      message: 'Persistent menstrual delays with progressive symptoms warrant endocrine evaluation.',
      severity: 'moderate'
    }
  ],
  HYPOTHYROIDISM: [
    {
      symptoms: ['fatigue_level', 'brain_fog'],
      message: 'Extreme fatigue accompanied by severe brain fog and sluggish reflexes can be signs of advanced thyroid deficiency or early myxedema state. Consult a doctor promptly.',
      severity: 'critical'
    }
  ],
  HYPERTHYROIDISM: [
    {
      symptoms: ['heart_rate', 'heat_intolerance'],
      message: 'A rapid, pounding heart rate combined with severe heat intolerance or excessive sweating may indicate thyroid storm warning signs. Seek urgent clinical care.',
      severity: 'critical'
    }
  ],
  UTERINE_FIBROIDS: [
    {
      symptoms: ['heavy_bleeding_fib', 'anemia_symptoms'],
      message: 'Extremely heavy bleeding accompanied by signs of severe anemia (dizziness, fainting, breathlessness) requires urgent clinical intervention.',
      severity: 'critical'
    }
  ],
  ENDOMETRIOSIS: [
    {
      symptoms: ['dysmenorrhea_score', 'blood_cyclic'],
      message: 'Debilitating cycle pain accompanied by visible blood in your stool or urine is a critical warning sign of deep infiltrating endometriosis. Seek immediate medical attention.',
      severity: 'critical'
    }
  ],
  ENDOMETRIAL_CANCER: [
    {
      symptoms: ['postmenopausal_bleeding'],
      message: 'Any postmenopausal bleeding, spotting, or unusual discharge is abnormal and requires immediate evaluation by a gynecologist to rule out endometrial malignancy.',
      severity: 'critical'
    }
  ],
  cervical: [
    {
      symptoms: ["abnormal_bleeding", "pelvic_pain"],
      message: "Abnormal vaginal bleeding accompanied by pelvic pain warrants immediate clinical evaluation to rule out advanced cervical lesions.",
      severity: "critical"
    },
    {
      symptoms: ["heavy_bleeding", "severe_pain"],
      message: "Heavy bleeding with severe pain warrants immediate medical attention.",
      severity: "critical"
    }
  ],
  endometrial: [
    {
      symptoms: ["postmenopausal_bleeding"],
      message: "Postmenopausal bleeding or abnormal spotting is a high-urgency indicator for endometrial cancer. Seek an immediate evaluation.",
      severity: "critical"
    }
  ]
};

export default RED_FLAGS_CONFIG;
