import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from '../../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const emailUser = process.env.EMAIL_USER || null;
const emailPassword = process.env.EMAIL_PASSWORD || null;

const transporter =
  emailUser && emailPassword
    ? nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: parseInt(process.env.EMAIL_PORT || '587'),
        secure: process.env.EMAIL_SECURE === 'true', // false for port 587
        auth: {
          user: emailUser,
          pass: emailPassword
        }
      })
    : null;

/**
 * Load template HTML and replace placeholders dynamically.
 */
const getTemplateHtml = (templateName, replacements) => {
  try {
    const templateFilePath = path.join(__dirname, 'templates', `${templateName}.html`);
    
    if (!fs.existsSync(templateFilePath)) {
      throw new Error(`Email template not found at: ${templateFilePath}`);
    }

    let html = fs.readFileSync(templateFilePath, 'utf8');

    // Replace keys e.g. {{url}} -> value
    Object.entries(replacements).forEach(([key, val]) => {
      html = html.replaceAll(`{{${key}}}`, val || '');
    });

    return html;
  } catch (error) {
    logger.error(`[EmailService] Error loading template ${templateName}:`, error.message);
    // Return a raw fallback HTML string
    return `<div style="padding: 20px; font-family: sans-serif;">
      <h2>FemWell AI</h2>
      <p>Content replacements: ${JSON.stringify(replacements)}</p>
    </div>`;
  }
};

/**
 * Send an HTML email.
 * Falls back to console mockup if credentials are absent.
 * @param {object} mailOptions - Options containing: to, subject, templateName, replacements.
 * @returns {Promise<boolean>} Success indicator.
 */
export const sendEmail = async ({ to, subject, templateName, replacements }) => {
  const html = getTemplateHtml(templateName, replacements);

  if (!transporter) {
    logger.info(`
[EMAIL MOCK] ====================================================
TO:      ${to}
SUBJECT: ${subject}
TEMPLATE: ${templateName}
URL:      ${replacements.url || 'None'}
DATA:     ${JSON.stringify(replacements, null, 2)}
=================================================================
    `);
    return true;
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"FemWell AI" <noreply@femwellai.com>',
      to,
      subject,
      html
    });

    logger.info(`[EmailService] Email successfully sent to ${to}. MessageId: ${info.messageId}`);
    return true;
  } catch (error) {
    logger.error('[EmailService] SMTP email delivery failed:', error.message);
    return false;
  }
};

export default sendEmail;
