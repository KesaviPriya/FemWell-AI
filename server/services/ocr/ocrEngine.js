import fs from 'fs';
import pdfParse from 'pdf-parse';
import { createWorker } from 'tesseract.js';
import logger from '../../utils/logger.js';
import { parseReportText } from './reportParser.js';

/**
 * Run OCR extraction and parsing pipeline on a report file.
 * Handles PDFs (via pdf-parse) and Images (via Tesseract.js).
 * @param {string} filePath - Absolute path to local file.
 * @param {string} reportType - BLOOD_TEST, THYROID_PANEL, etc.
 * @returns {Promise<object>} Parsed report data.
 */
export const runOCRPipeline = async (filePath, reportType) => {
  logger.info(`[OCREngine] Initiating OCR for: ${filePath} (${reportType})`);
  
  let rawText = '';
  
  if (!fs.existsSync(filePath)) {
    throw new Error(`Report file not found at: ${filePath}`);
  }

  const ext = filePath.split('.').pop().toLowerCase();

  try {
    if (ext === 'pdf') {
      logger.info('[OCREngine] PDF extension identified. Parsing PDF pages...');
      const dataBuffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(dataBuffer);
      rawText = pdfData.text;
    } else if (['png', 'jpg', 'jpeg'].includes(ext)) {
      logger.info('[OCREngine] Image format identified. Running Tesseract.js worker...');
      const worker = await createWorker('eng');
      const result = await worker.recognize(filePath);
      rawText = result.data.text;
      await worker.terminate();
    } else {
      // Treat as plain text fallback (e.g. for mock test template reports)
      logger.info('[OCREngine] File format falls back to plain text read.');
      rawText = fs.readFileSync(filePath, 'utf-8');
    }

    if (!rawText || rawText.trim().length === 0) {
      throw new Error('OCR completed but extracted text content is empty.');
    }

    // Clean and normalize spacing
    const cleanedText = rawText.replace(/\s+/g, ' ').trim();
    logger.info(`[OCREngine] Text extraction complete. Characters read: ${cleanedText.length}`);

    // Parse values
    const parseResults = await parseReportText(cleanedText, reportType);

    return {
      ocrRawText: cleanedText,
      ...parseResults
    };
  } catch (error) {
    logger.error('[OCREngine] OCR pipeline failed:', error.message);
    throw error;
  }
};

export default runOCRPipeline;
