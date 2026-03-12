const Subscription = require('../models/Subscription');

/**
 * Middleware to check if user has an active subscription
 */
const checkActiveSubscription = async (req, res, next) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    const subscription = await Subscription.findOne({
      userId,
      status: 'active',
    }).populate('planId');

    if (!subscription) {
      return res.status(403).json({
        success: false,
        message: 'No active subscription found. Please purchase a subscription.',
      });
    }

    // Check if subscription is expired
    if (new Date() > subscription.endDate) {
      subscription.status = 'expired';
      await subscription.save();

      return res.status(403).json({
        success: false,
        message: 'Subscription has expired. Please renew your subscription.',
      });
    }

    // Attach subscription to request for use in route handlers
    req.subscription = subscription;
    req.subscriptionPlan = subscription.planId;

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error checking subscription',
      error: error.message,
    });
  }
};

/**
 * Middleware to check if user is admin
 */
const checkAdmin = (req, res, next) => {
  try {
    const userRole = req.user?.role;

    if (userRole !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Admin access required',
      });
    }

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error checking admin permission',
      error: error.message,
    });
  }
};

/**
 * Middleware to check download eligibility
 */
const checkDownloadEligibility = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    const { documentTemplate } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    const subscription = await Subscription.findOne({
      userId,
      status: 'active',
    }).populate('planId');

    if (!subscription) {
      return res.status(403).json({
        success: false,
        message: 'No active subscription found. Please purchase a subscription.',
      });
    }

    // Check if subscription is expired
    if (new Date() > subscription.endDate) {
      subscription.status = 'expired';
      await subscription.save();

      return res.status(403).json({
        success: false,
        message: 'Subscription has expired. Please renew your subscription.',
      });
    }

    const plan = subscription.planId;

    // If pro plan (unlimited), allow download
    if (plan.documentsAllowed === -1) {
      req.subscription = subscription;
      req.subscriptionPlan = plan;
      return next();
    }

    // Get list of unique documents downloaded in this subscription
    const DocumentDownload = require('../models/DocumentDownload');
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
      uniqueDocumentsDownloaded.includes(documentTemplate);

    if (!canDownload) {
      return res.status(403).json({
        success: false,
        message: `You have reached your download limit (${plan.documentsAllowed} document${
          plan.documentsAllowed > 1 ? 's' : ''
        }). Upgrade your plan to download more.`,
        remainingQuota: 0,
      });
    }

    req.subscription = subscription;
    req.subscriptionPlan = plan;
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error checking download eligibility',
      error: error.message,
    });
  }
};

module.exports = {
  checkActiveSubscription,
  checkAdmin,
  checkDownloadEligibility,
};
