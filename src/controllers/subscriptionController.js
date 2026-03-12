const Subscription = require('../models/Subscription');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const Payment = require('../models/Payment');
const DocumentDownload = require('../models/DocumentDownload');
const User = require('../models/User');

/**
 * Get all available subscription plans
 */
exports.getPlans = async (req, res) => {
  try {
    const plans = await SubscriptionPlan.find({ isActive: true }).sort('price');

    res.status(200).json({
      success: true,
      message: 'Plans fetched successfully',
      data: plans,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching plans',
      error: error.message,
    });
  }
};

/**
 * Get current user's subscription
 */
exports.getCurrentSubscription = async (req, res) => {
  try {
    const userId = req.user.id;

    const subscription = await Subscription.findOne({
      userId,
      status: 'active',
    })
      .populate('planId')
      .populate('paymentId');

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'No active subscription found',
      });
    }

    // Check if subscription is expired
    if (new Date() > subscription.endDate) {
      subscription.status = 'expired';
      await subscription.save();

      return res.status(404).json({
        success: false,
        message: 'Subscription has expired',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Current subscription fetched successfully',
      data: subscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching subscription',
      error: error.message,
    });
  }
};

/**
 * Get subscription history for user
 */
exports.getSubscriptionHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    const subscriptions = await Subscription.find({ userId })
      .populate('planId')
      .populate('paymentId')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Subscription.countDocuments({ userId });

    res.status(200).json({
      success: true,
      message: 'Subscription history fetched successfully',
      data: subscriptions,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching subscription history',
      error: error.message,
    });
  }
};

/**
 * Get user's download quota remaining
 */
exports.getDownloadQuota = async (req, res) => {
  try {
    const userId = req.user.id;

    const subscription = await Subscription.findOne({
      userId,
      status: 'active',
    }).populate('planId');

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'No active subscription found',
      });
    }

    // Check if subscription is expired
    if (new Date() > subscription.endDate) {
      subscription.status = 'expired';
      await subscription.save();

      return res.status(404).json({
        success: false,
        message: 'Subscription has expired',
      });
    }

    const plan = subscription.planId;
    const documentsAllowed = plan.documentsAllowed;

    // Get list of unique documents downloaded in this subscription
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
    const remainingQuota =
      documentsAllowed === -1
        ? -1
        : Math.max(0, documentsAllowed - uniqueDocumentsDownloaded.length);

    res.status(200).json({
      success: true,
      message: 'Download quota fetched successfully',
      data: {
        planName: plan.displayName,
        totalAllowed: documentsAllowed,
        downloaded: uniqueDocumentsDownloaded,
        remaining: remainingQuota,
        subscriptionEndsAt: subscription.endDate,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching download quota',
      error: error.message,
    });
  }
};

/**
 * Cancel subscription
 */
exports.cancelSubscription = async (req, res) => {
  try {
    const userId = req.user.id;
    const { reason } = req.body;

    const subscription = await Subscription.findOne({
      userId,
      status: 'active',
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'No active subscription found',
      });
    }

    subscription.status = 'cancelled';
    subscription.cancellationDate = new Date();
    subscription.cancellationReason = reason || 'User cancelled';
    await subscription.save();

    // Remove current subscription reference from user
    await User.findByIdAndUpdate(userId, { currentSubscription: null });

    res.status(200).json({
      success: true,
      message: 'Subscription cancelled successfully',
      data: subscription,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error cancelling subscription',
      error: error.message,
    });
  }
};

/**
 * Check if user can download a specific document
 */
exports.checkDownloadEligibility = async (req, res) => {
  try {
    const userId = req.user.id;
    const { documentTemplate } = req.body;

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
      return res.status(200).json({
        success: true,
        message: 'User is eligible to download',
        eligible: true,
      });
    }

    // Get list of unique documents downloaded in this subscription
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
        eligible: false,
        remainingQuota: 0,
      });
    }

    res.status(200).json({
      success: true,
      message: 'User is eligible to download',
      eligible: true,
      planName: plan.displayName,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error checking download eligibility',
      error: error.message,
    });
  }
};
