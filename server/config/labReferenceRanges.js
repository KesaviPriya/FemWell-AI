/**
 * Standard clinical reference ranges for lab values.
 * Citations are sourced from Mayo Clinic Laboratories and the American Thyroid Association (ATA).
 */
export const labReferenceRanges = {
  // Thyroid panel
  TSH: {
    name: 'Thyroid Stimulating Hormone',
    min: 0.45,
    max: 4.5,
    unit: 'mIU/L',
    citation: 'American Thyroid Association (ATA) Guidelines'
  },
  T3: {
    name: 'Total Triiodothyronine',
    min: 80.0,
    max: 200.0,
    unit: 'ng/dL',
    citation: 'Mayo Clinic Laboratories'
  },
  T4: {
    name: 'Total Thyroxine',
    min: 4.5,
    max: 12.0,
    unit: 'µg/dL',
    citation: 'Mayo Clinic Laboratories'
  },
  'Free T3': {
    name: 'Free Triiodothyronine',
    min: 2.3,
    max: 4.2,
    unit: 'pg/mL',
    citation: 'Mayo Clinic Laboratories'
  },
  'Free T4': {
    name: 'Free Thyroxine',
    min: 0.8,
    max: 1.8,
    unit: 'ng/dL',
    citation: 'Mayo Clinic Laboratories'
  },

  // Hormonal panel
  LH: {
    name: 'Luteinizing Hormone',
    min: 2.0,
    max: 15.0,
    unit: 'mIU/mL',
    citation: 'Mayo Clinic Laboratories'
  },
  FSH: {
    name: 'Follicle Stimulating Hormone',
    min: 3.0,
    max: 10.0,
    unit: 'mIU/mL',
    citation: 'Mayo Clinic Laboratories'
  },
  AMH: {
    name: 'Anti-Müllerian Hormone',
    min: 1.0,
    max: 4.0,
    unit: 'ng/mL',
    citation: 'Mayo Clinic Laboratories'
  },
  Prolactin: {
    name: 'Prolactin',
    min: 4.8,
    max: 23.3,
    unit: 'ng/mL',
    citation: 'Mayo Clinic Laboratories'
  },
  Testosterone: {
    name: 'Total Testosterone',
    min: 15.0,
    max: 70.0,
    unit: 'ng/dL',
    citation: 'Mayo Clinic Laboratories (Female adult)'
  },
  Estradiol: {
    name: 'Estradiol',
    min: 15.0,
    max: 350.0,
    unit: 'pg/mL',
    citation: 'Mayo Clinic Laboratories'
  }
};

export default labReferenceRanges;
