import labReferenceRanges from '../../config/labReferenceRanges.js';
import logger from '../../utils/logger.js';

/**
 * Service to extract structured lab values from raw OCR text using regex and pattern matching.
 */
export const LabValueExtractor = {
  /**
   * Parse ocrRawText based on reportType and map to structured lab values.
   * @param {string} ocrRawText - Cleaned text from the report.
   * @param {string} reportType - Type of report (THYROID_PANEL, HORMONE_PANEL, ULTRASOUND, etc.)
   * @returns {Array<object>} Array of parsed parameters.
   */
  extractLabValues(ocrRawText, reportType) {
    const type = (reportType || '').toUpperCase();
    logger.info(`[LabValueExtractor] Extracting values for type: ${type}`);

    const results = [];

    if (type === 'THYROID_PANEL') {
      const targets = ['TSH', 'Free T4', 'Free T3', 'T3', 'T4'];
      targets.forEach(paramName => {
        const extracted = this.parseNumericParam(ocrRawText, paramName);
        if (extracted) results.push(extracted);
      });
    } else if (type === 'HORMONE_PANEL' || type === 'PCOS_PANEL' || type === 'BLOOD_TEST') {
      const targets = ['LH', 'FSH', 'AMH', 'Prolactin', 'Testosterone', 'Estradiol'];
      targets.forEach(paramName => {
        const extracted = this.parseNumericParam(ocrRawText, paramName);
        if (extracted) results.push(extracted);
      });

      // Special check for LH/FSH Ratio calculation if both are present
      const lhObj = results.find(r => r.testName === 'LH');
      const fshObj = results.find(r => r.testName === 'FSH');
      if (lhObj && fshObj && parseFloat(fshObj.value) > 0) {
        const lhVal = parseFloat(lhObj.value);
        const fshVal = parseFloat(fshObj.value);
        const ratio = (lhVal / fshVal).toFixed(2);
        const isRatioAbnormal = parseFloat(ratio) > 2.0;

        results.push({
          testName: 'LH/FSH Ratio',
          value: ratio,
          unit: '',
          referenceRange: '0.0 - 2.0',
          isAbnormal: isRatioAbnormal,
          flagDirection: isRatioAbnormal ? 'high' : 'normal'
        });
      }
    } else if (type === 'ULTRASOUND') {
      // Parse ultrasound findings
      const findings = this.parseUltrasoundFindings(ocrRawText);
      results.push(...findings);
    } else {
      // Generic fallback: Try to match any parameters defined in labReferenceRanges
      Object.keys(labReferenceRanges).forEach(paramName => {
        const extracted = this.parseNumericParam(ocrRawText, paramName);
        if (extracted) results.push(extracted);
      });
    }

    logger.info(`[LabValueExtractor] Extracted ${results.length} parameters.`);
    return results;
  },

  /**
   * Helper to parse a single numeric parameter using regex.
   */
  parseNumericParam(text, paramName) {
    const rangeConfig = labReferenceRanges[paramName];
    if (!rangeConfig) return null;

    // Build regex patterns to find the parameter name and its value
    // Support formats like "TSH: 4.5", "TSH - 4.5", "TSH 4.5", "Free T4: 1.2"
    let regexPattern;
    if (paramName === 'T4') {
      // Ensure we don't match "Free T4" when looking for "T4" (Total T4)
      regexPattern = `\\b(?<!Free\\s+)(?:Total\\s+)?T4\\b\\s*[:\\-\\s]?\\s*([\\d\\.]+)`;
    } else if (paramName === 'T3') {
      // Ensure we don't match "Free T3" when looking for "T3" (Total T3)
      regexPattern = `\\b(?<!Free\\s+)(?:Total\\s+)?T3\\b\\s*[:\\-\\s]?\\s*([\\d\\.]+)`;
    } else if (paramName === 'Free T4') {
      regexPattern = `\\b(?:Free\\s+T4|FT4)\\b\\s*[:\\-\\s]?\\s*([\\d\\.]+)`;
    } else if (paramName === 'Free T3') {
      regexPattern = `\\b(?:Free\\s+T3|FT3)\\b\\s*[:\\-\\s]?\\s*([\\d\\.]+)`;
    } else {
      regexPattern = `\\b${paramName.replace('(', '\\(').replace(')', '\\)')}\\b\\s*[:\\-\\s]?\\s*([\\d\\.]+)`;
    }

    const regex = new RegExp(regexPattern, 'i');
    const match = text.match(regex);

    if (match) {
      const val = parseFloat(match[1]);
      if (isNaN(val)) return null;

      let isAbnormal = false;
      let flagDirection = 'normal';

      if (val < rangeConfig.min) {
        isAbnormal = true;
        flagDirection = 'low';
      } else if (val > rangeConfig.max) {
        isAbnormal = true;
        flagDirection = 'high';
      }

      return {
        testName: paramName,
        value: val.toString(),
        unit: rangeConfig.unit,
        referenceRange: `${rangeConfig.min} - ${rangeConfig.max}`,
        isAbnormal,
        flagDirection
      };
    }

    return null;
  },

  /**
   * Helper to parse Ultrasound findings.
   */
  parseUltrasoundFindings(text) {
    const findings = [];
    const lowerText = text.toLowerCase();

    // 1. Ovarian Cysts
    // Look for presence or absence of cysts
    const cystRegex = /\bcysts?\b/i;
    if (cystRegex.test(lowerText)) {
      // Check for negations like "no cyst", "no ovarian cysts", "without cysts", "normal ovaries"
      const noCystRegex = /(?:no|without|negative\s+for|normal\s+bilateral\s+ovaries\s+without)\s+.*?\bcysts?\b/i;
      const hasCyst = !noCystRegex.test(lowerText);

      findings.push({
        testName: 'Ovarian Cysts',
        value: hasCyst ? 'Present' : 'Absent',
        unit: '',
        referenceRange: 'Absent',
        isAbnormal: hasCyst,
        flagDirection: hasCyst ? 'high' : 'normal'
      });
    }

    // 2. Antral Follicle Count
    // Look for antral follicles or count numbers
    // e.g. "follicle count of 14", "15 follicles detected", "follicles: left 12, right 14"
    const follicleCountRegex = /(?:follicle\s+count|follicles?)\s*(?:of|is|:)?\s*(\d+)/i;
    const follicleMatch = lowerText.match(follicleCountRegex);
    if (follicleMatch) {
      const count = parseInt(follicleMatch[1], 10);
      if (!isNaN(count)) {
        // Rotterdam criteria: >= 12 follicles per ovary indicates PCOS risk
        const isAbnormal = count >= 12;
        findings.push({
          testName: 'Ovarian Follicle Count',
          value: count.toString(),
          unit: 'follicles',
          referenceRange: '< 12 per ovary',
          isAbnormal,
          flagDirection: isAbnormal ? 'high' : 'normal'
        });
      }
    }

    // 3. Endometrial Thickness
    // e.g. "endometrial thickness of 12 mm", "ET: 8.5 mm", "endometrium measures 9mm"
    const etRegex = /(?:endometrial\s+thickness|endometrium|et)\s*(?:measures|of|is|:)?\s*([\d\.]+)\s*(?:mm|cm)/i;
    const etMatch = lowerText.match(etRegex);
    if (etMatch) {
      let val = parseFloat(etMatch[1]);
      const isCm = /cm/i.test(etMatch[0]);
      if (isCm) val = val * 10; // Convert cm to mm

      if (!isNaN(val)) {
        // Endometrial thickness: normal range depends on menstrual phase, general warning above 10-12mm
        const isAbnormal = val > 10.0;
        findings.push({
          testName: 'Endometrial Thickness',
          value: val.toString(),
          unit: 'mm',
          referenceRange: '≤ 10 mm',
          isAbnormal,
          flagDirection: isAbnormal ? 'high' : 'normal'
        });
      }
    }

    // 4. Uterine Fibroids
    // Look for fibroids, leiomyomas, or myomas
    const fibroidRegex = /\b(?:fibroids?|leiomyomas?|myomas?)\b/i;
    if (fibroidRegex.test(lowerText)) {
      const noFibroidRegex = /(?:no|without|negative\s+for)\s+.*?\b(?:fibroids?|leiomyomas?|myomas?)\b/i;
      const hasFibroid = !noFibroidRegex.test(lowerText);

      findings.push({
        testName: 'Uterine Fibroids',
        value: hasFibroid ? 'Present' : 'Absent',
        unit: '',
        referenceRange: 'Absent',
        isAbnormal: hasFibroid,
        flagDirection: hasFibroid ? 'high' : 'normal'
      });
    }

    return findings;
  }
};

export default LabValueExtractor;
