import path from 'path';
import { fileURLToPath } from 'url';
import { runOCRPipeline } from '../services/ocr/ocrEngine.js';
import logger from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const runOCRTest = async () => {
  const defaultPath = path.join(__dirname, 'samples', 'sample_blood_test_template.txt');
  const filePath = process.argv[2] || defaultPath;

  logger.info(`[TEST] Starting OCR verification checks for target file: ${filePath}`);

  try {
    const result = await runOCRPipeline(filePath, 'BLOOD_TEST');

    console.log('\n================================================================');
    console.log('[TEST] Cleaned Extracted OCR text (first 180 chars):');
    console.log(result.ocrRawText.slice(0, 180) + '...');
    console.log('----------------------------------------------------------------');
    console.log('[TEST] Parsed Parameters Matrix:');

    result.parsedValues.forEach((val) => {
      const color = val.status === 'NORMAL' ? '\x1b[32m' : '\x1b[31m';
      console.log(
        `  - ${val.parameter.padEnd(25)}: ${val.value.padEnd(8)} ${val.unit.padEnd(8)} [Ref: ${val.referenceRange.padEnd(12)}] -> ${color}${val.status}\x1b[0m`
      );
    });

    console.log('----------------------------------------------------------------');
    console.log('[TEST] Flagged out-of-bound parameters:');
    if (result.flaggedParameters.length > 0) {
      result.flaggedParameters.forEach((flag) => {
        console.log(`  ⚠️  ${flag.parameter.padEnd(20)}: Value ${flag.value} — ${flag.concern}`);
      });
    } else {
      console.log('  No parameters flagged outside healthy bounds.');
    }

    console.log('----------------------------------------------------------------');
    console.log('[TEST] Plain-language AI Interpretation summary:');
    console.log(result.aiInterpretation);
    console.log('================================================================\n');

    process.exit(0);
  } catch (error) {
    logger.error('[TEST] OCR verification script crashed:', error.message);
    process.exit(1);
  }
};

runOCRTest();
