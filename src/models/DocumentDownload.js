const mongoose = require('mongoose');

const DocumentDownloadSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    subscriptionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subscription',
      required: true,
    },
    documentTemplate: {
      type: String,
      required: true,
      // e.g., 'non_blacklist_1', 'make_in_india_2'
    },
    downloadedAt: {
      type: Date,
      default: Date.now,
    },
    filePath: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Index for querying downloads by user and subscription
DocumentDownloadSchema.index({ userId: 1, subscriptionId: 1 });
DocumentDownloadSchema.index({ subscriptionId: 1 });

module.exports = mongoose.model('DocumentDownload', DocumentDownloadSchema);
