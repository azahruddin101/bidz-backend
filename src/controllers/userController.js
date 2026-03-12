const User = require('../models/User');
const DeletedUser = require('../models/DeletedUser');
const Subscription = require('../models/Subscription');

// Get all users with filters
const getAllUsers = async (req, res) => {
  try {
    const { status, role, search, page = 1, limit = 10 } = req.query;

    // Build filter query
    const filter = {};

    if (status === 'active') {
      filter.isActive = true;
    } else if (status === 'inactive') {
      filter.isActive = false;
    }

    if (role) {
      filter.role = role.toLowerCase();
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get users
    const users = await User.find(filter)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    // Get total count
    const total = await User.countDocuments(filter);

    res.status(200).json({
      success: true,
      message: 'Users retrieved successfully',
      data: {
        users,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving users',
      error: error.message,
    });
  }
};

// Delete user (admin only) - moves user to DeletedUsers table
const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { reason = '' } = req.body;
    const adminId = req.user._id;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Create deleted user record
    const deletedUser = new DeletedUser({
      originalUserId: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      deletedBy: 'admin',
      deletedByUserId: adminId,
      reason,
    });

    await deletedUser.save();

    // Delete user
    await User.findByIdAndDelete(userId);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting user',
      error: error.message,
    });
  }
};

// Disable user (admin only) - sets isActive to false
const disableUser = async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Disable user
    user.isActive = false;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'User disabled successfully',
      data: { user: user.toJSON() },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error disabling user',
      error: error.message,
    });
  }
};

// Enable user (admin only) - sets isActive to true
const enableUser = async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Enable user
    user.isActive = true;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'User enabled successfully',
      data: { user: user.toJSON() },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error enabling user',
      error: error.message,
    });
  }
};

// Delete own account (self delete with verification) - moves user to DeletedUsers table
const deleteOwnAccount = async (req, res) => {
  try {
    const userId = req.user._id;
    const { email, password } = req.body;

    // Verify email and password
    if (req.user.email !== email) {
      return res.status(400).json({
        success: false,
        message: 'Email does not match',
      });
    }

    // Get user with password
    const user = await User.findById(userId).select('+password');
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid password',
      });
    }

    // Create deleted user record
    const { reason = '' } = req.body;
    const deletedUser = new DeletedUser({
      originalUserId: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      deletedBy: 'self',
      reason,
    });

    await deletedUser.save();

    // Delete user
    await User.findByIdAndDelete(userId);

    res.status(200).json({
      success: true,
      message: 'Account deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting account',
      error: error.message,
    });
  }
};

// Get deleted users (admin only)
const getDeletedUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, role } = req.query;

    // Build filter query
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    if (role) {
      filter.role = role.toLowerCase();
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get deleted users
    const deletedUsers = await DeletedUser.find(filter)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ deletedAt: -1 });

    // Get total count
    const total = await DeletedUser.countDocuments(filter);

    res.status(200).json({
      success: true,
      message: 'Deleted users retrieved successfully',
      data: {
        deletedUsers,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving deleted users',
      error: error.message,
    });
  }
};

// Get own profile
const getOwnProfile = async (req, res) => {
  try {
    const userId = req.user._id;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Fetch active subscription with plan details
    const subscription = await Subscription.findOne({
      userId: userId,
      status: 'active',
    }).populate('planId');

    // Check if subscription is expired
    let activeSubscription = subscription;
    if (activeSubscription && new Date() > activeSubscription.endDate) {
      activeSubscription.status = 'expired';
      await activeSubscription.save();
      activeSubscription = null;
    }

    res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully',
      data: {
        user: user.toJSON(),
        subscription: activeSubscription ? activeSubscription.toObject() : null,
        subscriptionPlan: activeSubscription?.planId || null,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving profile',
      error: error.message,
    });
  }
};

// Update own profile
const updateOwnProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const { name, phone, avatar, address } = req.body;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // Update only provided fields
    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (avatar !== undefined) user.avatar = avatar;
    if (address !== undefined) {
      user.address = { ...user.address, ...address };
    }

    await user.save();

    // Fetch active subscription with plan details
    const subscription = await Subscription.findOne({
      userId: userId,
      status: 'active',
    }).populate('planId');

    // Check if subscription is expired
    let activeSubscription = subscription;
    if (activeSubscription && new Date() > activeSubscription.endDate) {
      activeSubscription.status = 'expired';
      await activeSubscription.save();
      activeSubscription = null;
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: user.toJSON(),
        subscription: activeSubscription ? activeSubscription.toObject() : null,
        subscriptionPlan: activeSubscription?.planId || null,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message,
    });
  }
};

module.exports = {
  getAllUsers,
  deleteUser,
  disableUser,
  enableUser,
  deleteOwnAccount,
  getDeletedUsers,
  getOwnProfile,
  updateOwnProfile,
};
