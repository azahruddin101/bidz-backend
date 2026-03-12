const mongoose = require('mongoose');

const SubscriptionPlanSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      enum: ['go', 'plus', 'pro'],
      lowercase: true,
    },
    displayName: {
      type: String,
      required: true,
      // e.g., "Basic Plan", "Plus Plan", "Pro Plan"
    },
    description: {
      type: String,
      default: '',
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    documentsAllowed: {
      type: Number,
      required: true,
      // 1 for go, 5 for plus, unlimited (-1) for pro
      default: 1,
    },
    durationDays: {
      type: Number,
      required: true,
      default: 30,
    },
    features: [
      {
        type: String,
        // e.g., "Download 1 document", "Redownload same document"
      },
    ],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('SubscriptionPlan', SubscriptionPlanSchema);
