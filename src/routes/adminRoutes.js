const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../middleware/auth');
const { checkAdmin } = require('../middleware/subscriptionMiddleware');
const adminSubscriptionController = require('../controllers/adminSubscriptionController');

/**
 * @swagger
 * /api/admin/plans:
 *   post:
 *     summary: Create new subscription plan
 *     description: Create a new subscription plan (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - displayName
 *               - price
 *               - documentsAllowed
 *             properties:
 *               name:
 *                 type: string
 *                 enum: [go, plus, pro]
 *                 description: Plan identifier
 *               displayName:
 *                 type: string
 *                 example: "Basic Plan"
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *                 example: 99
 *               currency:
 *                 type: string
 *                 default: INR
 *               documentsAllowed:
 *                 type: integer
 *                 description: "-1 for unlimited, positive integer for limit"
 *                 example: 1
 *               durationDays:
 *                 type: integer
 *                 default: 30
 *               features:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Plan created successfully
 *       400:
 *         description: Invalid plan name or duplicate plan
 *       403:
 *         description: Admin access required
 *       401:
 *         description: Unauthorized
 */
router.post('/plans', authenticate, authorize('admin'), adminSubscriptionController.createPlan);

/**
 * @swagger
 * /api/admin/plans:
 *   get:
 *     summary: Get all subscription plans
 *     description: Fetch all subscription plans with optional filtering (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filter by active status
 *     responses:
 *       200:
 *         description: All plans fetched successfully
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
 *       403:
 *         description: Admin access required
 *       401:
 *         description: Unauthorized
 */
router.get('/plans', authenticate, authorize('admin'), adminSubscriptionController.getAllPlans);

/**
 * @swagger
 * /api/admin/plans/{planId}:
 *   get:
 *     summary: Get plan details
 *     description: Fetch details of a specific subscription plan (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: planId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Plan details fetched successfully
 *       404:
 *         description: Plan not found
 *       403:
 *         description: Admin access required
 *       401:
 *         description: Unauthorized
 */
router.get('/plans/:planId', authenticate, authorize('admin'), adminSubscriptionController.getPlanDetails);

/**
 * @swagger
 * /api/admin/plans/{planId}:
 *   put:
 *     summary: Update subscription plan
 *     description: Update an existing subscription plan (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: planId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               displayName:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               documentsAllowed:
 *                 type: integer
 *               durationDays:
 *                 type: integer
 *               isActive:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Plan updated successfully
 *       404:
 *         description: Plan not found
 *       403:
 *         description: Admin access required
 *       401:
 *         description: Unauthorized
 */
router.put('/plans/:planId', authenticate, authorize('admin'), adminSubscriptionController.updatePlan);

/**
 * @swagger
 * /api/admin/plans/{planId}:
 *   delete:
 *     summary: Delete (deactivate) subscription plan
 *     description: Soft delete a subscription plan (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: planId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Plan deleted successfully
 *       400:
 *         description: Cannot delete plan with active subscriptions
 *       404:
 *         description: Plan not found
 *       403:
 *         description: Admin access required
 *       401:
 *         description: Unauthorized
 */
router.delete('/plans/:planId', authenticate, authorize('admin'), adminSubscriptionController.deletePlan);

/**
 * @swagger
 * /api/admin/statistics:
 *   get:
 *     summary: Get subscription statistics
 *     description: Fetch overall subscription and revenue statistics (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Statistics fetched successfully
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
 *                     byPlan:
 *                       type: object
 *                     overall:
 *                       type: object
 *       403:
 *         description: Admin access required
 *       401:
 *         description: Unauthorized
 */
router.get('/statistics', authenticate, authorize('admin'), adminSubscriptionController.getSubscriptionStats);

/**
 * @swagger
 * /api/admin/subscriptions/{userId}:
 *   put:
 *     summary: Manage user subscription
 *     description: Manage user subscription (extend, cancel) - Admin only
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - action
 *             properties:
 *               action:
 *                 type: string
 *                 enum: [extend, cancel]
 *               daysToAdd:
 *                 type: integer
 *                 description: "Required when action is 'extend'"
 *               reason:
 *                 type: string
 *                 description: "Optional when action is 'cancel'"
 *     responses:
 *       200:
 *         description: Subscription managed successfully
 *       404:
 *         description: Active subscription not found for user
 *       400:
 *         description: Invalid action
 *       403:
 *         description: Admin access required
 *       401:
 *         description: Unauthorized
 */
router.put('/subscriptions/:userId', authenticate, authorize('admin'), adminSubscriptionController.manageUserSubscription);

module.exports = router;
