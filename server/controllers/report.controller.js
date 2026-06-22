import fs from 'fs';
import Report from '../models/Report.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { uploadFile } from '../services/cloudinary/cloudinaryService.js';
import { runOCRPipeline } from '../services/ocr/ocrEngine.js';
import ReportIntelligenceOrchestrator from '../services/reportIntelligence/ReportIntelligenceOrchestrator.service.js';
import calculateUserHealthScore from '../services/ai/healthScoreCalculator.js';
import Assessment from '../models/Assessment.js';
import SymptomLog from '../models/SymptomLog.js';
import CycleLog from '../models/CycleLog.js';
import MoodLog from '../models/MoodLog.js';
import PDFDocument from 'pdfkit';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import { ERROR_CODES } from '../utils/errorCodes.js';
import logger from '../utils/logger.js';

/**
 * Helper to compile user logs for Health Score updates.
 */
const compileHistoryPayload = async (userId) => {
  const user = await User.findById(userId);
  const assessments = await Assessment.find({ userId });
  const symptoms = await SymptomLog.find({ userId }).sort({ date: -1 }).limit(10);
  const cycles = await CycleLog.find({ userId }).sort({ cycleStartDate: -1 }).limit(5);
  const mood = await MoodLog.find({ userId }).sort({ date: -1 }).limit(10);
  const reports = await Report.find({ userId });

  return {
    assessments,
    symptoms: symptoms.flatMap((s) => s.symptoms),
    cycles,
    mood,
    reports,
    userProfile: user
  };
};

/**
 * Upload and automatically trigger AI OCR parsing of reports.
 */
export const uploadReport = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json(
      errorResponse('No medical report file uploaded.', ERROR_CODES.VALIDATION_ERROR)
    );
  }

  const { reportType } = req.body;

  try {
    logger.info(`[ReportController] Received file: ${req.file.originalname}`);

    // 1. Upload file to Cloudinary / Local Static Folder
    const uploadResult = await uploadFile(req.file.path);

    // 2. Create the Report Document
    const report = await Report.create({
      userId: req.user.id,
      reportType: reportType || 'BLOOD_TEST',
      fileUrl: uploadResult.fileUrl,
      fileName: req.file.originalname,
      fileType: req.file.mimetype,
      fileSize: req.file.size
    });

    // 3. Process OCR immediately
    try {
      const parsedData = await runOCRPipeline(req.file.path, report.reportType);
      report.ocrRawText = parsedData.ocrRawText;
      await ReportIntelligenceOrchestrator.process(report);
      await report.save();
    } catch (processErr) {
      await Report.findByIdAndDelete(report._id);
      throw processErr;
    }

    // 4. Update Health Score
    const historyPayload = await compileHistoryPayload(req.user.id);
    await calculateUserHealthScore(req.user.id, historyPayload);

    // 5. Create Notification
    await Notification.create({
      userId: req.user.id,
      type: 'REPORT_ANALYZED',
      message: `Your medical report ${report.fileName} has been analyzed. Flagged items: ${report.flaggedParameters.length}`
    });

    res.status(201).json(
      successResponse('Report uploaded and analyzed successfully.', report)
    );
  } catch (err) {
    next(err);
  }
};

/**
 * Trigger analysis of an uploaded report.
 */
export const analyzeReport = async (req, res, next) => {
  const { id } = req.params;

  try {
    const report = await Report.findOne({ _id: id, userId: req.user.id });
    if (!report) {
      return res.status(404).json(
        errorResponse('Report record not found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }

    // Re-run ocr analysis using local file check or link reference
    const tempPath = `./uploads/${report.fileName}`;
    if (!fs.existsSync(tempPath)) {
      return res.status(400).json(
        errorResponse('Local copy of report not found for analysis. Upload file again.', ERROR_CODES.VALIDATION_ERROR)
      );
    }

    const parsedData = await runOCRPipeline(tempPath, report.reportType);

    report.ocrRawText = parsedData.ocrRawText;
    await ReportIntelligenceOrchestrator.process(report);
    await report.save();

    // Update Health Score
    const historyPayload = await compileHistoryPayload(req.user.id);
    await calculateUserHealthScore(req.user.id, historyPayload);

    res.status(200).json(successResponse('Report analyzed successfully.', report));
  } catch (err) {
    next(err);
  }
};

/**
 * Fetch all reports for the current user.
 */
export const getReports = async (req, res, next) => {
  try {
    const reports = await Report.find({ userId: req.user.id }).sort({ uploadedAt: -1 });
    res.status(200).json(successResponse('Medical reports retrieved.', reports));
  } catch (err) {
    next(err);
  }
};

/**
 * Fetch details of a single report.
 */
export const getReportById = async (req, res, next) => {
  try {
    const report = await Report.findOne({ _id: req.params.id, userId: req.user.id });
    if (!report) {
      return res.status(404).json(
        errorResponse('Report record not found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }
    res.status(200).json(successResponse('Report details retrieved.', report));
  } catch (err) {
    next(err);
  }
};

/**
 * Delete a report record.
 */
export const deleteReport = async (req, res, next) => {
  try {
    const report = await Report.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!report) {
      return res.status(404).json(
        errorResponse('Report record not found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }
    res.status(200).json(successResponse('Report record deleted.'));
  } catch (err) {
    next(err);
  }
};

/**
 * Stream parsed lab results as a PDF download.
 */
export const downloadReportAnalysis = async (req, res, next) => {
  const { id } = req.params;

  try {
    const report = await Report.findOne({ _id: id, userId: req.user.id });
    if (!report) {
      return res.status(404).json(
        errorResponse('Report not found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=report_analysis_${id}.pdf`);

    const doc = new PDFDocument({ margin: 40 });
    doc.pipe(res);

    doc.fillColor('#7C3AED').fontSize(18).font('Helvetica-Bold').text('FemWell AI — Lab Analysis');
    doc.moveDown();
    
    doc.fillColor('#1E1B4B').fontSize(11).font('Helvetica-Bold');
    doc.text(`Report File: ${report.fileName}`);
    doc.text(`Report Type: ${report.reportType}`);
    doc.text(`Processed At: ${report.processedAt ? new Date(report.processedAt).toLocaleDateString() : 'Pending'}`);
    doc.moveDown();

    doc.strokeColor('#E5E7EB').moveTo(40, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown();

    doc.fontSize(12).text('1. PARSED PARAMETERS MATRIX');
    doc.moveDown(0.3);

    doc.fontSize(9).font('Helvetica-Bold');
    doc.text('Parameter', 50, doc.y, { continued: true });
    doc.text('Value', 180, doc.y, { continued: true });
    doc.text('Reference Range', 280, doc.y, { continued: true });
    doc.text('Status', 420, doc.y);
    doc.moveDown(0.2);

    doc.font('Helvetica');
    report.parsedValues.forEach((val) => {
      doc.text(val.parameter, 50, doc.y, { continued: true });
      doc.text(`${val.value} ${val.unit}`, 180, doc.y, { continued: true });
      doc.text(val.referenceRange, 280, doc.y, { continued: true });
      
      if (val.status !== 'NORMAL') {
        doc.fillColor('#EF4444').font('Helvetica-Bold');
      } else {
        doc.fillColor('#22C55E');
      }
      doc.text(val.status, 420, doc.y);
      doc.fillColor('#1E1B4B').font('Helvetica');
      doc.moveDown(0.1);
    });

    doc.moveDown();
    doc.fontSize(12).font('Helvetica-Bold').text('2. AI CLINICAL SUMMARY INTERPRETATION');
    doc.moveDown(0.3);
    doc.fontSize(9).font('Helvetica').text(report.aiInterpretation, { width: 490 });
    
    doc.moveDown();
    doc.fontSize(12).font('Helvetica-Bold').text('3. FLAGGED OUT-OF-BOUND VALUES');
    doc.moveDown(0.3);
    doc.fontSize(9).font('Helvetica');
    if (report.flaggedParameters.length > 0) {
      report.flaggedParameters.forEach((flag) => {
        doc.text(`• ${flag.parameter}: ${flag.value} — ${flag.concern}`, { width: 490 });
        doc.moveDown(0.1);
      });
    } else {
      doc.text('No values flagged outside physiological bounds.');
    }

    doc.end();
  } catch (err) {
    next(err);
  }
};

/**
 * Share report with doctor.
 */
export const shareReportWithDoctor = async (req, res, next) => {
  const { id } = req.params;
  try {
    const report = await Report.findOneAndUpdate(
      { _id: id, userId: req.user.id },
      { reviewedByDoctor: false }, // Reset doctor review on new share
      { new: true }
    );
    if (!report) {
      return res.status(404).json(
        errorResponse('Report record not found.', ERROR_CODES.VALIDATION_ERROR)
      );
    }
    res.status(200).json(successResponse('Report shared with doctor successfully.', report));
  } catch (err) {
    next(err);
  }
};
