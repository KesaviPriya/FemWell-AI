import PDFDocument from 'pdfkit';
import logger from '../../utils/logger.js';

/**
 * Generate a professional A4 Health Passport PDF and write it to the provided stream.
 * @param {NodeJS.WritableStream} writeStream - Express response or file stream.
 * @param {object} passportData - Patient clinical logs.
 */
export const generateHealthPassportPDF = (writeStream, passportData) => {
  const { user = {}, score = {}, assessments = [], symptoms = [], reports = [], doctorNotes = '' } = passportData;
  
  logger.info(`[PDFGenerator] Generating health passport PDF for user: ${user.name || 'User'}`);

  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  doc.pipe(writeStream);

  // Colors
  const primaryColor = '#7C3AED'; // Violet
  const darkTextColor = '#1E1B4B';
  const lightGrey = '#F9FAFB';
  const borderColor = '#E5E7EB';

  // --- HEADER ---
  doc.fillColor(primaryColor).fontSize(22).font('Helvetica-Bold').text('FemWell AI', { continued: true });
  doc.fillColor(darkTextColor).fontSize(10).font('Helvetica').text('   Know Your Body. Protect Your Future.', { align: 'right' });
  doc.moveDown(0.5);

  // Divider Line
  doc.strokeColor(primaryColor).lineWidth(2).moveTo(40, doc.y).lineTo(550, doc.y).stroke();
  doc.moveDown(1);

  // Patient Profile Details Box
  const startY = doc.y;
  doc.fillColor(lightGrey).rect(40, startY, 510, 80).fill();
  doc.strokeColor(borderColor).lineWidth(1).rect(40, startY, 510, 80).stroke();

  doc.fillColor(darkTextColor).fontSize(11).font('Helvetica-Bold');
  doc.text('PATIENT PROFILE SUMMARY', 50, startY + 10);
  
  doc.font('Helvetica').fontSize(9);
  doc.text(`Name: ${user.name || 'N/A'}`, 50, startY + 30);
  doc.text(`Email: ${user.email || 'N/A'}`, 50, startY + 45);
  doc.text(`Age: ${user.age || 'N/A'} yrs`, 50, startY + 60);

  doc.text(`Blood Group: ${user.bloodGroup || 'Not Provided'}`, 250, startY + 30);
  doc.text(`Weight: ${user.weight || 0} kg`, 250, startY + 45);
  doc.text(`Height: ${user.height || 0} cm (BMI: ${user.BMI || 'N/A'})`, 250, startY + 60);

  doc.text(`Health Score: ${score.overallScore || 'N/A'}/100`, 420, startY + 30);
  doc.text(`Trend: ${score.trend || 'STABLE'}`, 420, startY + 45);
  doc.text(`Date: ${new Date().toLocaleDateString()}`, 420, startY + 60);

  doc.y = startY + 95;

  // --- DISCLAIMER (PROMINENT) ---
  doc.fillColor('#FDF2F8').rect(40, doc.y, 510, 35).fill();
  doc.strokeColor('#FBCFE8').lineWidth(1).rect(40, doc.y, 510, 35).stroke();
  doc.fillColor('#9D174D').font('Helvetica-Bold').fontSize(8).text('⚠️ MEDICAL SCREENING DISCLAIMER:', 50, doc.y + 6);
  doc.font('Helvetica').text('FemWell AI is a preventive health screening and educational tool. It does not provide medical diagnoses. Always consult a licensed healthcare provider for medical advice, diagnosis, or treatment.', 50, doc.y + 16, { width: 490 });
  
  doc.moveDown(3);

  // --- SECTION 1: HEALTH SCORE OVERVIEW ---
  doc.fillColor(darkTextColor).fontSize(12).font('Helvetica-Bold').text('1. HEALTH SCORE CATEGORIES', 40, doc.y);
  doc.moveDown(0.3);
  
  const categoryScores = score.categoryScores || {};
  const categoriesTableY = doc.y;
  doc.font('Helvetica').fontSize(9);
  doc.text(`Hormonal Health: ${categoryScores.hormonal || 100}/100`, 50, categoriesTableY);
  doc.text(`Reproductive Health: ${categoryScores.reproductive || 100}/100`, 220, categoriesTableY);
  doc.text(`Metabolic Health: ${categoryScores.metabolic || 100}/100`, 390, categoriesTableY);
  doc.text(`Mental Wellness: ${categoryScores.mentalWellness || 100}/100`, 50, categoriesTableY + 15);
  doc.text(`Lifestyle Index: ${categoryScores.lifestyle || 100}/100`, 220, categoriesTableY + 15);

  doc.moveDown(3.5);

  // --- SECTION 2: CONDITION RISK MATRIX ---
  doc.fillColor(darkTextColor).fontSize(12).font('Helvetica-Bold').text('2. CONDITION RISK MATRIX', 40, doc.y);
  doc.moveDown(0.5);

  // Table Headers
  const tableTop = doc.y;
  doc.fontSize(9).font('Helvetica-Bold');
  doc.text('Condition Screened', 50, tableTop);
  doc.text('Risk Level', 220, tableTop);
  doc.text('Calculated Score', 340, tableTop);
  doc.text('Last Assessed Date', 450, tableTop);

  doc.strokeColor(borderColor).lineWidth(1).moveTo(40, tableTop + 13).lineTo(550, tableTop + 13).stroke();
  
  // Populate Rows
  const conditions = [
    'PCOS', 'PCOD', 'HYPOTHYROIDISM', 'HYPERTHYROIDISM', 'UTERINE_FIBROIDS', 'ENDOMETRIOSIS', 'ENDOMETRIAL_CANCER'
  ];

  let currentY = tableTop + 18;
  doc.font('Helvetica').fontSize(9);

  conditions.forEach((cond) => {
    const matched = assessments.find((a) => a.conditionType === cond);
    const riskLvl = matched ? matched.riskLevel : 'Not Assessed';
    const scoreVal = matched ? `${matched.riskScore}/100` : '—';
    const dateStr = matched ? new Date(matched.createdAt).toLocaleDateString() : '—';

    doc.text(cond, 50, currentY);
    
    // Color code risk level
    if (riskLvl === 'CRITICAL' || riskLvl === 'HIGH') {
      doc.fillColor('#EF4444').font('Helvetica-Bold');
    } else if (riskLvl === 'MODERATE') {
      doc.fillColor('#F59E0B').font('Helvetica-Bold');
    } else {
      doc.fillColor('#22C55E');
    }
    doc.text(riskLvl, 220, currentY);
    
    doc.fillColor(darkTextColor).font('Helvetica');
    doc.text(scoreVal, 340, currentY);
    doc.text(dateStr, 450, currentY);

    currentY += 16;
  });

  doc.y = currentY + 10;

  // Check if we need a page break before active symptoms and recommendations
  if (doc.y > 550) {
    doc.addPage();
  }

  // --- SECTION 3: ACTIVE SYMPTOMS ---
  doc.fillColor(darkTextColor).fontSize(12).font('Helvetica-Bold').text('3. ACTIVE SYMPTOM SUMMARY (LAST 30 DAYS)', 40, doc.y);
  doc.moveDown(0.3);
  doc.fontSize(9).font('Helvetica');
  if (symptoms && symptoms.length > 0) {
    const list = symptoms.map((s) => `${s.name} (Severity: ${s.severity}/10)`).join(', ');
    doc.text(list, 50, doc.y, { width: 490 });
  } else {
    doc.text('No active symptoms logged in this period.', 50, doc.y);
  }
  doc.moveDown(2);

  // --- SECTION 4: CLINICAL RECOMMENDATIONS ---
  doc.fillColor(darkTextColor).fontSize(12).font('Helvetica-Bold').text('4. PERSONALIZED RECOMMENDATIONS', 40, doc.y);
  doc.moveDown(0.3);
  doc.fontSize(9).font('Helvetica');

  // Hardcoded or dynamically compiled recommendations list
  const recs = [
    'Monitor endocrine logs and complete thyroid screenings if fatigue scales rise.',
    'Sustain a dietary pattern focused on fiber and low-glycemic complexes to manage insulin ratios.',
    'Keep an active log of your menstrual cycles (regularity, flow intensity) in the Wellness Dashboard.',
    'Consult a certified healthcare provider to review this passport and run targeted hormone diagnostics.'
  ];

  recs.forEach((rec, idx) => {
    doc.text(`${idx + 1}. ${rec}`, 50, doc.y);
    doc.moveDown(0.2);
  });
  doc.moveDown(1.5);

  // --- SECTION 5: CLINICAL NOTES FROM DOCTOR ---
  doc.fillColor(darkTextColor).fontSize(12).font('Helvetica-Bold').text('5. CLINICAL DOCTOR CONSULTATION NOTES', 40, doc.y);
  doc.moveDown(0.3);
  doc.fontSize(9).font('Helvetica');
  if (doctorNotes) {
    doc.text(doctorNotes, 50, doc.y, { width: 490 });
  } else {
    doc.text('No consultation review notes attached to this passport.', 50, doc.y);
  }

  // --- FOOTER (PAGE NUMBERS AND DISCLAIMER) ---
  const pages = doc.bufferedPageRange();
  for (let i = 0; i < pages.count; i++) {
    doc.switchToPage(i);
    doc.strokeColor(borderColor).lineWidth(1).moveTo(40, 780).lineTo(550, 780).stroke();
    doc.fontSize(7).fillColor('#6B7280');
    doc.text(
      'Generated by FemWell AI — For educational purposes only. Not a medical diagnostic document.',
      40,
      787,
      { align: 'left' }
    );
    doc.text(`Page ${i + 1} of ${pages.count}`, 500, 787, { align: 'right' });
  }

  doc.end();
};

export default generateHealthPassportPDF;
