import mongoose from 'mongoose';

const claimCategorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  description: String,
  maxAmount: Number,
  requiresReceipt: { type: Boolean, default: true },
  isActive: { type: Boolean, default: true }
}, {
  timestamps: true
});

claimCategorySchema.index({ isActive: 1, code: 1 });

export default mongoose.model('ClaimCategory', claimCategorySchema);

