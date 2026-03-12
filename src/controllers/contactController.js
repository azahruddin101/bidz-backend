const Contact = require('../models/Contact');
const { sendContactEmail, sendAcknowledgmentEmail } = require('../config/nodemailer');

/**
 * @desc    Submit contact form (Public)
 * @route   POST /api/contact/submit
 * @access  Public
 */
const submitContactForm = async (req, res) => {
  try {
    const { companyName, email, mobile, message } = req.body;

    // Validate required fields
    if (!companyName || !email || !mobile || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: companyName, email, mobile, message',
      });
    }

    // Create contact entry in database
    const contact = await Contact.create({
      companyName,
      email,
      mobile,
      message,
    });

    // Send email to admin (non-blocking)
    sendContactEmail({
      companyName,
      email,
      mobile,
      message,
    }).catch(error => {
      console.error('Failed to send contact email to admin:', error);
    });

    // Send acknowledgment email to user (non-blocking)
    sendAcknowledgmentEmail({
      companyName,
      email,
      mobile,
      message,
    }).catch(error => {
      console.error('Failed to send acknowledgment email:', error);
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for contacting us! We will get back to you soon.',
      data: {
        id: contact._id,
        companyName: contact.companyName,
        email: contact.email,
        createdAt: contact.createdAt,
      },
    });
  } catch (error) {
    console.error('Error submitting contact form:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit contact form. Please try again later.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * @desc    Get all contact submissions (Admin)
 * @route   GET /api/contact/admin/submissions
 * @access  Private (Admin)
 */
const getAllContacts = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    // Build query
    const query = { isDeleted: false };

    // Filter by status
    if (status && ['new', 'read', 'responded'].includes(status)) {
      query.status = status;
    }

    // Search functionality
    if (search) {
      query.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } },
        { message: { $regex: search, $options: 'i' } },
      ];
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOptions = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    // Execute query
    const [contacts, totalCount] = await Promise.all([
      Contact.find(query)
        .sort(sortOptions)
        .limit(parseInt(limit))
        .skip(skip)
        .lean(),
      Contact.countDocuments(query),
    ]);

    // Calculate stats
    const stats = await Contact.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const statusStats = {
      new: 0,
      read: 0,
      responded: 0,
      total: totalCount,
    };

    stats.forEach(stat => {
      statusStats[stat._id] = stat.count;
    });

    res.status(200).json({
      success: true,
      data: contacts,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalItems: totalCount,
        itemsPerPage: parseInt(limit),
      },
      stats: statusStats,
    });
  } catch (error) {
    console.error('Error fetching contacts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contact submissions',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * @desc    Get single contact submission (Admin)
 * @route   GET /api/contact/admin/submissions/:id
 * @access  Private (Admin)
 */
const getContactById = async (req, res) => {
  try {
    const { id } = req.params;

    const contact = await Contact.findById(id);

    if (!contact || contact.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Contact submission not found',
      });
    }

    // Mark as read if status is 'new'
    if (contact.status === 'new') {
      contact.status = 'read';
      await contact.save();
    }

    res.status(200).json({
      success: true,
      data: contact,
    });
  } catch (error) {
    console.error('Error fetching contact:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contact submission',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * @desc    Update contact status (Admin)
 * @route   PATCH /api/contact/admin/submissions/:id/status
 * @access  Private (Admin)
 */
const updateContactStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validate status
    if (!status || !['new', 'read', 'responded'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be one of: new, read, responded',
      });
    }

    const contact = await Contact.findById(id);

    if (!contact || contact.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Contact submission not found',
      });
    }

    contact.status = status;
    await contact.save();

    res.status(200).json({
      success: true,
      message: 'Contact status updated successfully',
      data: contact,
    });
  } catch (error) {
    console.error('Error updating contact status:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update contact status',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * @desc    Delete contact submission (Admin)
 * @route   DELETE /api/contact/admin/submissions/:id
 * @access  Private (Admin)
 */
const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;

    const contact = await Contact.findById(id);

    if (!contact || contact.isDeleted) {
      return res.status(404).json({
        success: false,
        message: 'Contact submission not found',
      });
    }

    // Soft delete
    contact.isDeleted = true;
    await contact.save();

    res.status(200).json({
      success: true,
      message: 'Contact submission deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting contact:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete contact submission',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

/**
 * @desc    Get contact statistics (Admin)
 * @route   GET /api/contact/admin/stats
 * @access  Private (Admin)
 */
const getContactStats = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    // Get stats for the specified period
    const [statusStats, recentContacts, timeSeriesData] = await Promise.all([
      // Status breakdown
      Contact.aggregate([
        { $match: { isDeleted: false } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]),

      // Recent contacts count
      Contact.countDocuments({
        isDeleted: false,
        createdAt: { $gte: startDate },
      }),

      // Time series data
      Contact.aggregate([
        {
          $match: {
            isDeleted: false,
            createdAt: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const stats = {
      new: 0,
      read: 0,
      responded: 0,
      total: 0,
    };

    statusStats.forEach(stat => {
      stats[stat._id] = stat.count;
      stats.total += stat.count;
    });

    res.status(200).json({
      success: true,
      data: {
        statusBreakdown: stats,
        recentSubmissions: recentContacts,
        timeSeriesData: timeSeriesData.map(item => ({
          date: item._id,
          count: item.count,
        })),
        period: `${days} days`,
      },
    });
  } catch (error) {
    console.error('Error fetching contact stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch contact statistics',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

module.exports = {
  submitContactForm,
  getAllContacts,
  getContactById,
  updateContactStatus,
  deleteContact,
  getContactStats,
};
