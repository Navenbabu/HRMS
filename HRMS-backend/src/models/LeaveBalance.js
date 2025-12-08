import mongoose from 'mongoose';

const leaveBalanceSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  leaveBalances: [{
    leaveType: {
      type: String,
      enum: ['casual', 'sick', 'earned', 'maternity', 'paternity', 'unpaid', 'special'],
      required: true
    },
    total: {
      type: Number,
      required: true
    },
    used: {
      type: Number,
      default: 0
    },
    remaining: {
      type: Number,
      required: true
    }
  }]
}, {
  timestamps: true
});

// Compound unique index
leaveBalanceSchema.index({ employee: 1, year: 1 }, { unique: true });

export default mongoose.model('LeaveBalance', leaveBalanceSchema);
