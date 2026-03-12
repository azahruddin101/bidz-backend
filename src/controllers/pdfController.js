const fs = require('fs').promises;
const path = require('path');
const handlebars = require('handlebars');
const puppeteer = require('puppeteer');
const Subscription = require('../models/Subscription');
const DocumentDownload = require('../models/DocumentDownload');

const ALLOWED_TEMPLATES = [
  'non_blacklist_1', 'non_blacklist_2', 'non_blacklist_3',
  'make_in_india_1', 'make_in_india_2', 'make_in_india_3',
  'escalation_matrix_1', 'escalation_matrix_2', 'escalation_matrix_3',
  'non_relation_1', 'non_relation_2', 'non_relation_3',
  'non_conviction_1', 'non_conviction_2', 'non_conviction_3',
  'financial_standing_1', 'financial_standing_2', 'financial_standing_3',
  'bid_security_1', 'bid_security_2', 'bid_security_3',
  'warranty_declaration_1', 'warranty_declaration_2', 'warranty_declaration_3',
  'msme_emd_1', 'msme_emd_2', 'msme_emd_3',
  'msme_turnover_1', 'msme_turnover_2', 'msme_turnover_3',
  'bid_terms_1', 'bid_terms_2', 'bid_terms_3',
  'land_border_1', 'land_border_2', 'land_border_3',
  'oem_authorization_1', 'oem_authorization_2', 'oem_authorization_3',
  'lowest_price_1', 'lowest_price_2', 'lowest_price_3',
  'mrp_declaration_1', 'mrp_declaration_2', 'mrp_declaration_3'
];

const validateMargin = (value, defaultValue = 2) => {
  const parsed = parseFloat(value);
  if (isNaN(parsed) || parsed < 0 || parsed > 250) {
    return defaultValue;
  }
  return parsed;
};

const injectPreviewTextWatermark = (html, watermarkText) => {
  if (!watermarkText) {
    return html;
  }

  const escapedWatermarkText = handlebars.escapeExpression(watermarkText);
  const watermarkOverlay = `
<style id="preview-text-watermark-style">
  .preview-text-watermark {
    position: fixed;
    left: 50%;
    transform: translate(-50%, -50%) rotate(-32deg);
    z-index: 0;
    opacity: 0.12;
    pointer-events: none;
    user-select: none;
    font-family: 'Times New Roman', Times, serif;
    font-size: 68px;
    font-weight: 700;
    color: #555;
    letter-spacing: 4px;
    white-space: nowrap;
  }

  .preview-text-watermark.top {
    top: 14%;
  }

  .preview-text-watermark.center {
    top: 50%;
  }

  .preview-text-watermark.bottom {
    top: 86%;
  }
</style>
<div class="preview-text-watermark top">${escapedWatermarkText}</div>
<div class="preview-text-watermark center">${escapedWatermarkText}</div>
<div class="preview-text-watermark bottom">${escapedWatermarkText}</div>`;

  if (html.includes('</body>')) {
    return html.replace('</body>', `${watermarkOverlay}\n</body>`);
  }

  return `${html}\n${watermarkOverlay}`;
};

const generatePdfResponse = async (req, res, options = {}) => {
  const {
    previewWatermarkText = null,
    filenameSuffix = 'document'
  } = options;

  let browser = null;

  try {
    // Check user authentication
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    const {
      templateType,
      commandant,
      organization,
      address,
      tenderNo,
      companyName,
      signatoryName,
      designation,
      marginTop,
      marginLeft,
      marginRight
    } = req.body;

    // Validate template
    if (!templateType || !ALLOWED_TEMPLATES.includes(templateType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or missing templateType.'
      });
    }

    // Check subscription and download eligibility (skip preview)
    if (filenameSuffix !== 'preview') {
      const subscription = await Subscription.findOne({
        userId,
        status: 'active',
      }).populate('planId');

      if (!subscription) {
        return res.status(403).json({
          success: false,
          message: 'No active subscription found. Please purchase a subscription to download documents.',
        });
      }

      // Check if subscription is expired
      if (new Date() > subscription.endDate) {
        subscription.status = 'expired';
        await subscription.save();

        return res.status(403).json({
          success: false,
          message: 'Your subscription has expired. Please renew to continue downloading.',
        });
      }

      const plan = subscription.planId;

      // Check download eligibility (unless pro plan with unlimited downloads)
      if (plan.documentsAllowed !== -1) {
        const downloadsAggregate = await DocumentDownload.aggregate([
          {
            $match: {
              subscriptionId: subscription._id,
            },
          },
          {
            $group: {
              _id: '$documentTemplate',
            },
          },
        ]);

        const uniqueDocumentsDownloaded = downloadsAggregate.map((doc) => doc._id);
        const canDownload =
          uniqueDocumentsDownloaded.length < plan.documentsAllowed ||
          uniqueDocumentsDownloaded.includes(templateType);

        if (!canDownload) {
          return res.status(403).json({
            success: false,
            message: `You have reached your download limit (${plan.documentsAllowed} document${
              plan.documentsAllowed > 1 ? 's' : ''
            }). Upgrade your plan to download more.`,
            remainingQuota: 0,
          });
        }
      }
    }

    let watermarkImage = null;
    if (req.file) {
      const fileBuffer = req.file.buffer;
      const mimeType = req.file.mimetype;
      watermarkImage = `data:${mimeType};base64,${fileBuffer.toString('base64')}`;
    }

    const margins = {
      top: validateMargin(marginTop, 2),
      left: validateMargin(marginLeft, 2),
      right: validateMargin(marginRight, 2),
      bottom: 2
    };

    console.log('PDF Margins:', margins);

    if (!commandant || !organization || !address || !tenderNo ||
      !companyName || !signatoryName || !designation) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    const currentDate = new Date();
    const formattedDate = `${currentDate.getDate().toString().padStart(2, '0')}/${
      (currentDate.getMonth() + 1).toString().padStart(2, '0')}/${
      currentDate.getFullYear()}`;

    const templateData = {
      date: formattedDate,
      commandant,
      organization,
      address,
      tenderNo,
      companyName,
      signatoryName,
      designation,
      marginTop: margins.top,
      marginLeft: margins.left,
      marginRight: margins.right,
      marginBottom: margins.bottom,
      watermarkImage: watermarkImage || null
    };

    const templatePath = path.join(__dirname, `../../templates/${templateType}.hbs`);
    const templateContent = await fs.readFile(templatePath, 'utf-8');
    const template = handlebars.compile(templateContent);
    let html = template(templateData);

    if (previewWatermarkText) {
      html = injectPreviewTextWatermark(html, previewWatermarkText);
    }

    browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu'
      ]
    });

    const page = await browser.newPage();
    await page.setContent(html, {
      waitUntil: 'networkidle2'
    });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: false,
      margin: {
        top: `${margins.top}mm`,
        right: `${margins.right}mm`,
        bottom: `${margins.bottom}mm`,
        left: `${margins.left}mm`
      }
    });

    await browser.close();
    browser = null;

    // Record the download (skip for preview)
    if (filenameSuffix !== 'preview') {
      try {
        const subscription = await Subscription.findOne({
          userId,
          status: 'active',
        });

        if (subscription) {
          await DocumentDownload.create({
            userId,
            subscriptionId: subscription._id,
            documentTemplate: templateType,
          });
        }
      } catch (downloadTrackError) {
        console.error('Error tracking download:', downloadTrackError);
        // Don't fail the download if tracking fails
      }
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${templateType}-${filenameSuffix}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length);

    return res.end(pdfBuffer, 'binary');
  } catch (error) {
    if (browser) {
      try {
        await browser.close();
      } catch (closeError) {
        console.error('Error closing browser:', closeError);
      }
    }

    console.error('Error generating PDF:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate PDF document',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

/**
 * Generate PDF Document from Template
 * @route POST /api/pdf/generate-document
 * @access Private (Requires authentication)
 */
const generateDocument = async (req, res) => {
  return generatePdfResponse(req, res, {
    filenameSuffix: 'document'
  });
};

/**
 * Generate PDF Document Preview from Template
 * @route POST /api/pdf/generate-document-preview
 * @access Private (Requires authentication)
 */
const generateDocumentPreview = async (req, res) => {
  return generatePdfResponse(req, res, {
    previewWatermarkText: 'Gem E-Pulse',
    filenameSuffix: 'preview'
  });
};

module.exports = {
  generateDocument,
  generateDocumentPreview
};
