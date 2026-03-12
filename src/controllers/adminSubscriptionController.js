const SubscriptionPlan = require('../models/SubscriptionPlan');
const Subscription = require('../models/Subscription');
const Payment = require('../models/Payment');

/**
 * Create new subscription plan (Admin only)
 */
exports.createPlan = async (req, res) => {
  try {
    const { name, displayName, description, price, currency, documentsAllowed, durationDays, features } = req.body;

    // Validate plan name is one of the allowed types
    const allowedNames = ['go', 'plus', 'pro'];
    if (!allowedNames.includes(name.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: 'Invalid plan name. Must be one of: go, plus, pro',
      });
    }

    // Check if plan already exists
    const existingPlan = await SubscriptionPlan.findOne({ name: name.toLowerCase() });
    if (existingPlan) {
      return res.status(400).json({
        success: false,
        message: `Plan "${name}" already exists`,
      });
    }

    const plan = await SubscriptionPlan.create({
      name: name.toLowerCase(),
      displayName: displayName || name,
      description: description || '',
      price: parseInt(price),
      currency: currency || 'INR',
      documentsAllowed: documentsAllowed,
      durationDays: durationDays || 30,
      features: features || [],
      isActive: true,
    });

    res.status(201).json({
      success: true,
      message: 'Plan created successfully',
      data: plan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating plan',
      error: error.message,
    });
  }
};

/**
 * Get all subscription plans (Admin view)
 */
exports.getAllPlans = async (req, res) => {
  try {
    const { isActive } = req.query;
    const filter = {};

    if (isActive !== undefined) {
      filter.isActive = isActive === 'true';
    }

    const plans = await SubscriptionPlan.find(filter).sort('price');

    res.status(200).json({
      success: true,
      message: 'All plans fetched successfully',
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
 * Get plan details by ID
 */
exports.getPlanDetails = async (req, res) => {
  try {
    const { planId } = req.params;

    const plan = await SubscriptionPlan.findById(planId);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Plan not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Plan details fetched successfully',
      data: plan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching plan details',
      error: error.message,
    });
  }
};

/**
 * Update subscription plan
 */
exports.updatePlan = async (req, res) => {
  try {
    const { planId } = req.params;
    const updateData = req.body;

    // Don't allow changing the plan name
    delete updateData.name;

    const plan = await SubscriptionPlan.findByIdAndUpdate(planId, updateData, {
      new: true,
      runValidators: true,
    });

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Plan not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Plan updated successfully',
      data: plan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating plan',
      error: error.message,
    });
  }
};

/**
 * Delete subscription plan (soft delete by deactivating)
 */
exports.deletePlan = async (req, res) => {
  try {
    const { planId } = req.params;

    // Check if any active subscriptions exist for this plan
    const activeSubscriptions = await Subscription.countDocuments({
      planId,
      status: 'active',
    });

    if (activeSubscriptions > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete plan with ${activeSubscriptions} active subscriptions. Deactivate instead.`,
      });
    }

    const plan = await SubscriptionPlan.findByIdAndUpdate(
      planId,
      { isActive: false },
      { new: true }
    );

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: 'Plan not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Plan deleted successfully',
      data: plan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting plan',
      error: error.message,
    });
  }
};

/**
 * Get subscription statistics
 */
exports.getSubscriptionStats = async (req, res) => {
  try {
    const stats = {};

    // Get all plans with their subscription counts
    const plans = await SubscriptionPlan.find({});

    for (const plan of plans) {
      const activeCount = await Subscription.countDocuments({
        planId: plan._id,
        status: 'active',
      });

      const expiredCount = await Subscription.countDocuments({
        planId: plan._id,
        status: 'expired',
      });

      const cancelledCount = await Subscription.countDocuments({
        planId: plan._id,
        status: 'cancelled',
      });

      const totalRevenue = await Payment.aggregate([
        {
          $match: {
            planId: plan._id,
            status: 'succeeded',
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' },
          },
        },
      ]);

      stats[plan.name] = {
        planName: plan.displayName,
        price: plan.price,
        active: activeCount,
        expired: expiredCount,
        cancelled: cancelledCount,
        totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
        totalSubscriptions: activeCount + expiredCount + cancelledCount,
      };
    }

    // Overall statistics
    const totalActiveUsers = await Subscription.aggregate([
      {
        $match: { status: 'active' },
      },
      {
        $group: {
          _id: '$userId',
        },
      },
      {
        $count: 'count',
      },
    ]);

    const totalRevenue = await Payment.aggregate([
      {
        $match: { status: 'succeeded' },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      message: 'Subscription statistics fetched successfully',
      data: {
        byPlan: stats,
        overall: {
          totalActiveUsers: totalActiveUsers.length > 0 ? totalActiveUsers[0].count : 0,
          totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
          totalPayments: await Payment.countDocuments({ status: 'succeeded' }),
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching statistics',
      error: error.message,
    });
  }
};

/**
 * Manage user subscriptions (extend, cancel, etc.) - Admin only
 */
exports.manageUserSubscription = async (req, res) => {
  try {
    const { userId } = req.params;
    const { action, daysToAdd, reason } = req.body;

    const subscription = await Subscription.findOne({
      userId,
      status: 'active',
    });

    if (!subscription) {
      return res.status(404).json({
        success: false,
        message: 'Active subscription not found for user',
      });
    }

    if (action === 'extend') {
      const oldEndDate = new Date(subscription.endDate);
      subscription.endDate = new Date(oldEndDate.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
      await subscription.save();

      return res.status(200).json({
        success: true,
        message: `Subscription extended by ${daysToAdd} days`,
        data: subscription,
      });
    }

    if (action === 'cancel') {
      subscription.status = 'cancelled';
      subscription.cancellationDate = new Date();
      subscription.cancellationReason = reason || 'Admin cancelled';
      await subscription.save();

      return res.status(200).json({
        success: true,
        message: 'Subscription cancelled by admin',
        data: subscription,
      });
    }

    res.status(400).json({
      success: false,
      message: 'Invalid action',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error managing subscription',
      error: error.message,
    });
  }
};
