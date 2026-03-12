const User = require('../models/User');
const Subscription = require('../models/Subscription');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const { generateToken, generateRefreshToken } = require('../utils/jwt');

/**
 * Helper function to get user data with subscription details
 */
const getUserWithSubscription = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) return null;

    // Fetch active subscription with plan details
    const subscription = await Subscription.findOne({
      userId: userId,
      status: 'active',
    }).populate('planId');

    // Check if subscription is expired
    if (subscription && new Date() > subscription.endDate) {
      subscription.status = 'expired';
      await subscription.save();
      return { user: user.toJSON(), subscription: null, subscriptionPlan: null };
    }

    return {
      user: user.toJSON(),
      subscription: subscription ? subscription.toObject() : null,
      subscriptionPlan: subscription?.planId || null,
    };
  } catch (error) {
    console.error('Error fetching user with subscription:', error);
    return null;
  }
};

// Register
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already in use',
      });
    }

    // Create new user
    const user = new User({
      name,
      email,
      password,
    });

    await user.save();

    // Generate tokens
    const accessToken = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Save refresh token
    user.refreshTokens.push({ token: refreshToken });
    await user.save();

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        user: user.toJSON(),
        subscription: null,
        subscriptionPlan: null,
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error registering user',
      error: error.message,
    });
  }
};

// Login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email and select password
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Check if user is active
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'You are temporarily blocked contact support team',
      });
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Update last login
    user.lastLogin = new Date();

    // Generate tokens
    const accessToken = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    // Save refresh token
    user.refreshTokens.push({ token: refreshToken });
    await user.save();

    // Fetch subscription details
    const subscription = await Subscription.findOne({
      userId: user._id,
      status: 'active',
    }).populate('planId');

    // Check if subscription is expired
    let activeSubscription = subscription;
    if (activeSubscription && new Date() > activeSubscription.endDate) {
      activeSubscription.status = 'expired';
      await activeSubscription.save();
      activeSubscription = null;
    }

    // Build simplified subscription response
    const subscriptionResponse = activeSubscription
      ? {
          isSubscribed: true,
          subscriptionName: activeSubscription.planId.displayName,
          expiresAt: activeSubscription.endDate,
        }
      : {
          isSubscribed: false,
          subscriptionName: null,
          expiresAt: null,
        };

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.toJSON(),
        subscription: subscriptionResponse,
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error logging in',
      error: error.message,
    });
  }
};

// Logout
const logout = async (req, res) => {
  try {
    const userId = req.user._id;
    const token = req.headers.authorization?.split(' ')[1];

    // Remove refresh token from database
    const user = await User.findByIdAndUpdate(
      userId,
      { $pull: { refreshTokens: { token } } },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Logout successful',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error logging out',
      error: error.message,
    });
  }
};

// Create Admin (Admin Only)
const createAdmin = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already in use',
      });
    }

    // Create new admin user
    const user = new User({
      name,
      email,
      password,
      role: 'admin', // Set role to admin
    });

    await user.save();

    res.status(201).json({
      success: true,
      message: 'Admin account created successfully',
      data: {
        user: user.toJSON(),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating admin account',
      error: error.message,
    });
  }
};

module.exports = {
  register,
  login,
  logout,
  createAdmin,
  getUserWithSubscription,
};
