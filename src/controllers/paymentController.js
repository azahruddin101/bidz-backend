const Razorpay = require('razorpay');
const crypto = require('crypto');
const Payment = require('../models/Payment');
const Subscription = require('../models/Subscription');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const User = require('../models/User');

// Initialize Razorpay instance (lazy initialization with env check)
let razorpay = null;

const initializeRazorpay = () => {
  if (!razorpay && process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
  return razorpay;
};

/**
 * Create Razorpay order for subscription
 */
exports.createOrder = async (req, res) => {
  try {
    const userId = req.user.id;
    const { planId } = req.body;

    // Validate plan exists and is active
    const plan = await SubscriptionPlan.findById(planId);
    if (!plan || !plan.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Invalid or inactive plan',
      });
    }

    // Check if user already has an active subscription
    const existingSubscription = await Subscription.findOne({
      userId,
      status: 'active',
    });

    if (existingSubscription && new Date() < existingSubscription.endDate) {
      return res.status(400).json({
        success: false,
        message: 'User already has an active subscription. Cancel existing subscription to purchase new one.',
      });
    }

    // Create Razorpay order
    const rz = initializeRazorpay();
    if (!rz) {
      return res.status(400).json({
        success: false,
        message: 'Razorpay is not configured. Please check server configuration.',
      });
    }

    const options = {
      amount: parseInt(plan.price * 100), // Amount in paise (1 INR = 100 paise)
      currency: plan.currency,
      receipt: `rcpt_${userId.toString().slice(-10)}_${Date.now()}`,
      notes: {
        description: `${plan.displayName} - ${plan.durationDays} days subscription`,
        userId: userId.toString(),
        planId: planId.toString()
      }
    };

    const order = await rz.orders.create(options);

    // Create payment record
    const payment = await Payment.create({
      userId,
      planId,
      amount: plan.price,
      currency: plan.currency,
      razorpayOrderId: order.id,
      status: 'created',
      receiptId: options.receipt,
    });

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: {
        orderId: order.id,
        amount: plan.price,
        currency: plan.currency,
        planName: plan.displayName,
        paymentId: payment._id,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating order',
      error: error.message,
    });
  }
};

/**
 * Verify Razorpay payment
 */
exports.verifyPayment = async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    const userId = req.user.id;

    // Verify signature
    const hash = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (hash !== razorpaySignature) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payment signature. Payment verification failed.',
      });
    }

    // Find payment record
    const payment = await Payment.findOne({
      razorpayOrderId,
      userId,
    }).populate('planId');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment record not found',
      });
    }

    // Update payment record
    payment.razorpayPaymentId = razorpayPaymentId;
    payment.razorpaySignature = razorpaySignature;
    payment.status = 'succeeded';
    await payment.save();

    // Create subscription
    const plan = payment.planId;
    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + plan.durationDays);

    const subscription = await Subscription.create({
      userId,
      planId: plan._id,
      status: 'active',
      startDate,
      endDate,
      paymentId: payment._id,
    });

    // Update user's current subscription
    await User.findByIdAndUpdate(userId, {
      currentSubscription: subscription._id,
    });

    res.status(200).json({
      success: true,
      message: 'Payment verified successfully. Subscription activated.',
      data: {
        subscription,
        payment,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error verifying payment',
      error: error.message,
    });
  }
};

/**
 * Get payment history for user
 */
exports.getPaymentHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;

    const payments = await Payment.find({ userId })
      .populate('planId')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Payment.countDocuments({ userId });

    res.status(200).json({
      success: true,
      message: 'Payment history fetched successfully',
      data: payments,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching payment history',
      error: error.message,
    });
  }
};

/**
 * Get payment details by ID
 */
exports.getPaymentDetails = async (req, res) => {
  try {
    const userId = req.user.id;
    const { paymentId } = req.params;

    const payment = await Payment.findOne({
      _id: paymentId,
      userId,
    }).populate('planId');

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Payment details fetched successfully',
      data: payment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching payment details',
      error: error.message,
    });
  }
};
