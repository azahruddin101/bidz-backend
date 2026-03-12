const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const {
  checkActiveSubscription,
  checkDownloadEligibility,
} = require('../middleware/subscriptionMiddleware');
const subscriptionController = require('../controllers/subscriptionController');

/**
 * @swagger
 * /api/subscriptions/plans:
 *   get:
 *     summary: Get all available subscription plans
 *     description: Fetch all active subscription plans with their details
 *     tags: [Subscriptions]
 *     responses:
 *       200:
 *         description: Plans fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/SubscriptionPlan'
 */
router.get('/plans', subscriptionController.getPlans);

/**
 * @swagger
 * /api/subscriptions/current:
 *   get:
 *     summary: Get current user's active subscription
 *     description: Fetch the currently active subscription for the authenticated user
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current subscription fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Subscription'
 *       404:
 *         description: No active subscription found
 *       401:
 *         description: Unauthorized
 */
router.get('/current', authenticate, subscriptionController.getCurrentSubscription);

/**
 * @swagger
 * /api/subscriptions/history:
 *   get:
 *     summary: Get user's subscription history
 *     description: Fetch paginated subscription history for the authenticated user
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *     responses:
 *       200:
 *         description: Subscription history fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Subscription'
 *                 pagination:
 *                   type: object
 *       401:
 *         description: Unauthorized
 */
router.get('/history', authenticate, subscriptionController.getSubscriptionHistory);

/**
 * @swagger
 * /api/subscriptions/quota:
 *   get:
 *     summary: Get user's document download quota
 *     description: Fetch remaining download quota for the current subscription
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Download quota fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   type: object
 *                   properties:
 *                     planName:
 *                       type: string
 *                     totalAllowed:
 *                       type: integer
 *                     downloaded:
 *                       type: array
 *                     remaining:
 *                       type: integer
 *                     subscriptionEndsAt:
 *                       type: string
 *       404:
 *         description: No active subscription found
 *       401:
 *         description: Unauthorized
 */
router.get('/quota', authenticate, subscriptionController.getDownloadQuota);

/**
 * @swagger
 * /api/subscriptions/check-eligibility:
 *   post:
 *     summary: Check if user can download a specific document
 *     description: Verify download eligibility for a specific document template
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - documentTemplate
 *             properties:
 *               documentTemplate:
 *                 type: string
 *                 example: "non_blacklist_1"
 *     responses:
 *       200:
 *         description: User is eligible to download
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 eligible:
 *                   type: boolean
 *       403:
 *         description: User is not eligible
 *       401:
 *         description: Unauthorized
 */
router.post('/check-eligibility', authenticate, subscriptionController.checkDownloadEligibility);

/**
 * @swagger
 * /api/subscriptions/cancel:
 *   delete:
 *     summary: Cancel active subscription
 *     description: Cancel the user's active subscription
 *     tags: [Subscriptions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 example: "No longer needed"
 *     responses:
 *       200:
 *         description: Subscription cancelled successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 message:
 *                   type: string
 *                 data:
 *                   $ref: '#/components/schemas/Subscription'
 *       404:
 *         description: No active subscription found
 *       401:
 *         description: Unauthorized
 */
router.delete('/cancel', authenticate, subscriptionController.cancelSubscription);

module.exports = router;
