const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  deleteUser,
  disableUser,
  enableUser,
  deleteOwnAccount,
  getDeletedUsers,
  getOwnProfile,
  updateOwnProfile,
} = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const validationMiddleware = require('../middleware/validation');
const { deleteAccountSchema, deleteUserSchema, updateProfileSchema } = require('../validators/schemas');

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users with filters
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, inactive]
 *         description: Filter by user status
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [user, admin]
 *         description: Filter by user role
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by name or email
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
 *         description: Limit per page
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get('/', authenticate, getAllUsers);

/**
 * @swagger
 * /api/users/me:
 *   get:
 *     summary: Get own profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *       404:
 *         description: User not found
 */
router.get('/me', authenticate, getOwnProfile);

/**
 * @swagger
 * /api/users/me:
 *   patch:
 *     summary: Update own profile
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: "John Doe"
 *               phone:
 *                 type: string
 *                 example: "+1234567890"
 *               avatar:
 *                 type: string
 *                 format: uri
 *               address:
 *                 type: object
 *                 properties:
 *                   street:
 *                     type: string
 *                   city:
 *                     type: string
 *                   state:
 *                     type: string
 *                   zip:
 *                     type: string
 *                   country:
 *                     type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       404:
 *         description: User not found
 */
router.patch('/me', authenticate, validationMiddleware(updateProfileSchema), updateOwnProfile);

/**
 * @swagger
 * /api/users/{userId}:
 *   delete:
 *     summary: Delete user (admin only) - moves to DeletedUsers table
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               reason:
 *                 type: string
 *                 maxLength: 500
 *                 description: Reason for deleting the user
 *                 example: "Violating community guidelines"
 *     responses:
 *       200:
 *         description: User deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: User not found
 */
router.delete('/:userId', authenticate, authorize('admin'), validationMiddleware(deleteUserSchema), deleteUser);

/**
 * @swagger
 * /api/users/{userId}/disable:
 *   patch:
 *     summary: Disable user (admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     responses:
 *       200:
 *         description: User disabled successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: User not found
 */
router.patch('/:userId/disable', authenticate, authorize('admin'), disableUser);

/**
 * @swagger
 * /api/users/{userId}/enable:
 *   patch:
 *     summary: Enable user (admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     responses:
 *       200:
 *         description: User enabled successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions
 *       404:
 *         description: User not found
 */
router.patch('/:userId/enable', authenticate, authorize('admin'), enableUser);

/**
 * @swagger
 * /api/users/account/delete:
 *   delete:
 *     summary: Delete own account with verification
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: password123
 *               reason:
 *                 type: string
 *                 maxLength: 500
 *                 description: Optional reason for deleting the account
 *                 example: "Using competitor service"
 *     responses:
 *       200:
 *         description: Account deleted successfully
 *       400:
 *         description: Email does not match
 *       401:
 *         description: Invalid password
 */
router.delete('/account/delete', authenticate, validationMiddleware(deleteAccountSchema), deleteOwnAccount);

/**
 * @swagger
 * /api/users/deleted:
 *   get:
 *     summary: Get all deleted users (admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by name or email
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [user, admin]
 *         description: Filter by user role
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
 *         description: Limit per page
 *     responses:
 *       200:
 *         description: Deleted users retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Insufficient permissions (not an admin)
 */
router.get('/deleted', authenticate, authorize('admin'), getDeletedUsers);

module.exports = router;
