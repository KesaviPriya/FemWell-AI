import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import ReportIntelligenceOrchestrator from '../services/reportIntelligence/ReportIntelligenceOrchestrator.service.js';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runTest() {
  console.log('\n================================================================');
  console.log('[TEST] Starting Report Intelligence Engine Dry-Run Verification');
  console.log('================================================================\n');

  const samples = [
    {
      file: 'thyroid_sample.txt',
      type: 'THYROID_PANEL'
    },
    {
      file: 'hormone_sample.txt',
      type: 'HORMONE_PANEL'
    },
    {
      file: 'ultrasound_sample.txt',
      type: 'ULTRASOUND'
    },
    {
      file: 'sample_blood_test_template.txt',
      type: 'BLOOD_TEST'
    },
    {
      file: 'resume_sample.txt',
      type: 'BLOOD_TEST',
      shouldFail: true
    }
  ];

  for (const sample of samples) {
    const filePath = path.join(__dirname, 'samples', sample.file);
    if (!fs.existsSync(filePath)) {
      console.error(`[ERROR] File not found: ${filePath}`);
      continue;
    }

    console.log(`Analyzing: ${sample.file} as ${sample.type}`);
    const rawText = fs.readFileSync(filePath, 'utf-8');

    // Create a mock Mongoose document
    const mockReport = {
      _id: 'mock_report_id_123',
      ocrRawText: rawText,
      reportType: sample.type,
      parsedValues: [],
      aiInterpretation: '',
      aiInsights: [],
      flaggedParameters: [],
      relatedConditions: [],
      save: async function() {
        return this;
      }
    };

    try {
      const result = await ReportIntelligenceOrchestrator.process(mockReport);
      
      if (sample.shouldFail) {
        console.error(`\x1b[31m[FAIL] Expected failure for ${sample.file} but it passed!\x1b[0m`);
      } else {
        console.log('----------------------------------------------------------------');
        console.log(`Related Conditions: ${result.relatedConditions.join(', ')}`);
        console.log(`Interpretation: ${result.aiInterpretation}`);
        console.log(`Insights:`);
        result.aiInsights.forEach(ins => console.log(`  - ${ins}`));
        console.log(`Parsed Biomarkers:`);
        result.parsedValues.forEach(pv => {
          console.log(`  • ${pv.parameter}: ${pv.value} ${pv.unit} (Ref: ${pv.referenceRange}) -> ${pv.status}`);
        });
        console.log(`Flagged Parameters:`);
        result.flaggedParameters.forEach(fp => {
          console.log(`  ⚠️  ${fp.parameter} (${fp.value}): ${fp.concern}`);
        });
      }
      console.log('================================================================\n');
    } catch (err) {
      if (sample.shouldFail) {
        console.log(`\x1b[32m[PASS] Correctly rejected invalid document ${sample.file}: ${err.message}\x1b[0m`);
      } else {
        console.error(`\x1b[31m[ERROR] Failed to process valid report ${sample.file}: ${err.message}\x1b[0m`);
      }
      console.log('================================================================\n');
    }
  }

  process.exit(0);
}

runTest();
