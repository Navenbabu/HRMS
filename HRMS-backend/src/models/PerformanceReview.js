import mongoose from 'mongoose';

const performanceReviewSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  reviewer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reviewPeriod: {
    type: String,
    enum: ['Q1', 'Q2', 'Q3', 'Q4', 'Annual'],
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  ratings: {
    technical: { type: Number, min: 1, max: 5, required: true },
    communication: { type: Number, min: 1, max: 5, required: true },
    teamwork: { type: Number, min: 1, max: 5, required: true },
    leadership: { type: Number, min: 1, max: 5, required: true },
    punctuality: { type: Number, min: 1, max: 5, required: true },
    overall: { type: Number, min: 1, max: 5 }
  },
  strengths: {
    type: String
  },
  areasOfImprovement: {
    type: String
  },
  goals: [{
    type: String
  }],
  comments: {
    type: String
  },
  reviewDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['draft', 'completed', 'acknowledged'],
    default: 'draft'
  },
  employeeComments: {
    type: String
  },
  acknowledgedDate: {
    type: Date
  }
}, {
  timestamps: true
});

// Calculate overall rating before saving
performanceReviewSchema.pre('save', function(next) {
  const { technical, communication, teamwork, leadership, punctuality } = this.ratings;
  this.ratings.overall = Math.round((technical + communication + teamwork + leadership + punctuality) / 5 * 10) / 10;
  next();
});

export default mongoose.model('PerformanceReview', performanceReviewSchema);
