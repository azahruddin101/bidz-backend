const express = require('express');
const router = express.Router();
const { generateDocument, generateDocumentPreview } = require('../controllers/pdfController');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/multer');

/**
 * @swagger
 * /api/pdf/generate-document:
 *   post:
 *     summary: Generate PDF document from template with optional watermark image
 *     tags: [PDF]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - templateType
 *               - commandant
 *               - organization
 *               - address
 *               - tenderNo
 *               - companyName
 *               - signatoryName
 *               - designation
 *             properties:
 *               templateType:
 *                 type: string
 *                 enum: [
 *                   non_blacklist_1, non_blacklist_2, non_blacklist_3,
 *                   make_in_india_1, make_in_india_2, make_in_india_3,
 *                   escalation_matrix_1, escalation_matrix_2, escalation_matrix_3,
 *                   non_relation_1, non_relation_2, non_relation_3,
 *                   non_conviction_1, non_conviction_2, non_conviction_3,
 *                   financial_standing_1, financial_standing_2, financial_standing_3,
 *                   bid_security_1, bid_security_2, bid_security_3,
 *                   warranty_declaration_1, warranty_declaration_2, warranty_declaration_3,
 *                   msme_emd_1, msme_emd_2, msme_emd_3,
 *                   msme_turnover_1, msme_turnover_2, msme_turnover_3,
 *                   bid_terms_1, bid_terms_2, bid_terms_3,
 *                   land_border_1, land_border_2, land_border_3,
 *                   oem_authorization_1, oem_authorization_2, oem_authorization_3,
 *                   lowest_price_1, lowest_price_2, lowest_price_3,
 *                   mrp_declaration_1, mrp_declaration_2, mrp_declaration_3
 *                 ]
 *                 example: "non_blacklist_1"
 *                 description: "Template type to use for PDF generation"
 *               marginTop:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 250
 *                 default: 20
 *                 example: 25
 *                 description: "Top margin in millimeters (0-250mm, default: 20mm)"
 *               marginLeft:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 250
 *                 default: 20
 *                 example: 20
 *                 description: "Left margin in millimeters (0-250mm, default: 20mm)"
 *               marginRight:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 250
 *                 default: 20
 *                 example: 20
 *                 description: "Right margin in millimeters (0-250mm, default: 20mm)"
 *               commandant:
 *                 type: string
 *                 example: "John Doe"
 *                 description: "Name of the commandant"
 *               organization:
 *                 type: string
 *                 example: "ABC Organization"
 *                 description: "Organization name"
 *               address:
 *                 type: string
 *                 example: "New Delhi"
 *                 description: "Organization address"
 *               tenderNo:
 *                 type: string
 *                 example: "GEM12345"
 *                 description: "Tender reference number"
 *               companyName:
 *                 type: string
 *                 example: "XYZ Pvt Ltd"
 *                 description: "Company name"
 *               signatoryName:
 *                 type: string
 *                 example: "Michael Smith"
 *                 description: "Name of the signatory"
 *               designation:
 *                 type: string
 *                 example: "Director"
 *                 description: "Designation of the signatory"
 *               watermarkImage:
 *                 type: string
 *                 format: binary
 *                 description: "Optional watermark image file (JPEG, PNG, GIF, WebP). Max 5MB. Will be centered on the PDF with low opacity."
 *     responses:
 *       200:
 *         description: PDF document generated successfully
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       400:
 *         description: Missing required fields, invalid template type, or invalid image file
 *       401:
 *         description: Unauthorized - missing or invalid authentication token
 *       500:
 *         description: Server error
 *     security:
 *       - bearerAuth: []
 */
router.post('/generate-document', authenticate, upload.single('watermarkImage'), generateDocument);

/**
 * @swagger
 * /api/pdf/generate-document-preview:
 *   post:
 *     summary: Generate preview PDF document with "Gem E-Pulse" watermark at top, center, and bottom
 *     tags: [PDF]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - templateType
 *               - commandant
 *               - organization
 *               - address
 *               - tenderNo
 *               - companyName
 *               - signatoryName
 *               - designation
 *             properties:
 *               templateType:
 *                 type: string
 *                 enum: [
 *                   non_blacklist_1, non_blacklist_2, non_blacklist_3,
 *                   make_in_india_1, make_in_india_2, make_in_india_3,
 *                   escalation_matrix_1, escalation_matrix_2, escalation_matrix_3,
 *                   non_relation_1, non_relation_2, non_relation_3,
 *                   non_conviction_1, non_conviction_2, non_conviction_3,
 *                   financial_standing_1, financial_standing_2, financial_standing_3,
 *                   bid_security_1, bid_security_2, bid_security_3,
 *                   warranty_declaration_1, warranty_declaration_2, warranty_declaration_3,
 *                   msme_emd_1, msme_emd_2, msme_emd_3,
 *                   msme_turnover_1, msme_turnover_2, msme_turnover_3,
 *                   bid_terms_1, bid_terms_2, bid_terms_3,
 *                   land_border_1, land_border_2, land_border_3,
 *                   oem_authorization_1, oem_authorization_2, oem_authorization_3,
 *                   lowest_price_1, lowest_price_2, lowest_price_3,
 *                   mrp_declaration_1, mrp_declaration_2, mrp_declaration_3
 *                 ]
 *               marginTop:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 250
 *               marginLeft:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 250
 *               marginRight:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 250
 *               commandant:
 *                 type: string
 *               organization:
 *                 type: string
 *               address:
 *                 type: string
 *               tenderNo:
 *                 type: string
 *               companyName:
 *                 type: string
 *               signatoryName:
 *                 type: string
 *               designation:
 *                 type: string
 *               watermarkImage:
 *                 type: string
 *                 format: binary
 *                 description: Optional watermark image (same behavior as generate-document)
 *     responses:
 *       200:
 *         description: Preview PDF generated successfully
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 *       400:
 *         description: Missing required fields, invalid template type, or invalid image file
 *       401:
 *         description: Unauthorized - missing or invalid authentication token
 *       500:
 *         description: Server error
 *     security:
 *       - bearerAuth: []
 */
router.post('/generate-document-preview', authenticate, upload.single('watermarkImage'), generateDocumentPreview);

module.exports = router;
