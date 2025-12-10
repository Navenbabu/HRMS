import mongoose from 'mongoose';

const performanceReviewSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  cycle: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PerformanceCycle',
    required: true
  },
  status: {
    type: String,
    enum: ['DRAFT', 'SUBMITTED_BY_EMPLOYEE', 'REVIEWED_BY_MANAGER', 'FINALIZED'],
    default: 'DRAFT'
  },

  // Self Assessment
  selfRating: {
    type: Number,
    min: 1,
    max: 5
  },
  selfComment: {
    type: String,
    trim: true
  },

  // Manager Review
  managerRating: {
    type: Number,
    min: 1,
    max: 5
  },
  managerComment: {
    type: String,
    trim: true
  },

  // Final Outcome
  finalRating: {
    type: Number,
    min: 1,
    max: 5
  },
  feedback: {
    type: String,
    trim: true
  },

  submittedAt: {
    type: Date
  },
  reviewedAt: {
    type: Date
  },
  finalizedAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Ensure one review per employee per cycle
performanceReviewSchema.index({ employee: 1, cycle: 1 }, { unique: true });

export default mongoose.model('PerformanceReview', performanceReviewSchema);
