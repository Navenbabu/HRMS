import mongoose from 'mongoose';

const claimReceiptSchema = new mongoose.Schema({
  fileName: String,
  fileUrl: String,
  fileSize: Number,
  mimeType: String
}, { _id: false });

const claimSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  claimNumber: {
    type: String,
    unique: true,
    index: true
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  currency: {
    type: String,
    default: 'INR'
  },
  claimDate: {
    type: Date,
    required: true
  },
  receipts: [claimReceiptSchema],
  status: {
    type: String,
    enum: ['draft', 'submitted', 'approved', 'rejected', 'paid'],
    default: 'draft',
    index: true
  },
  submittedDate: Date,
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedDate: Date,
  rejectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  rejectedDate: Date,
  rejectionReason: String,
  paidDate: Date,
  paymentReference: String,
  remarks: String,
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Indexes for common queries
claimSchema.index({ employee: 1, status: 1, claimDate: -1 });
claimSchema.index({ claimDate: -1 });

claimSchema.pre('save', function (next) {
  if (!this.claimNumber) {
    const random = Math.floor(Math.random() * 9000) + 1000;
    this.claimNumber = `CLM-${Date.now()}-${random}`;
  }
  next();
});

export default mongoose.model('Claim', claimSchema);

