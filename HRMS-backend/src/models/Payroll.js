import mongoose from 'mongoose';

const payrollSchema = new mongoose.Schema({
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: true
  },
  month: {
    type: String, // Changed to String to support "December" or Enum, strictly Plan says String "December" or Number. Let's stick to simple.
    required: true
  },
  year: {
    type: Number,
    required: true
  },
  // Snapshot of structure at time of generation
  salaryStructure: {
    baseSalary: Number,
    hra: Number,
    da: Number,
    specialAllowance: Number,
    travelAllowance: Number,
    medicalAllowance: Number,
    grossSalary: Number
  },
  // Attendance Impact
  attendance: {
    totalDays: { type: Number, default: 30 },
    presentDays: { type: Number, default: 0 },
    paidLeaveDays: { type: Number, default: 0 },
    unpaidLeaveDays: { type: Number, default: 0 },
    payableDays: { type: Number, default: 0 }
  },
  // Financials
  earnings: {
    basic: Number,
    hra: Number,
    da: Number,
    special: Number,
    bonus: { type: Number, default: 0 },
    totalEarnings: Number
  },
  deductions: {
    pf: { type: Number, default: 0 },
    professionalTax: { type: Number, default: 0 },
    tax: { type: Number, default: 0 }, // TDS
    unpaidLeaveDeduction: { type: Number, default: 0 },
    other: { type: Number, default: 0 },
    totalDeductions: Number
  },
  netSalary: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['draft', 'processed', 'paid'],
    default: 'draft'
  },
  paymentDate: Date,
  processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  remarks: String
}, {
  timestamps: true
});

// Compound unique index
payrollSchema.index({ employee: 1, month: 1, year: 1 }, { unique: true });

// Calculate totals before saving
payrollSchema.pre('save', function (next) {
  const totalAllowances = Object.values(this.allowances).reduce((sum, val) => sum + val, 0);
  this.grossSalary = this.basicSalary + totalAllowances;
  this.totalDeductions = Object.values(this.deductions).reduce((sum, val) => sum + val, 0);
  this.netSalary = this.grossSalary - this.totalDeductions;
  next();
});

export default mongoose.model('Payroll', payrollSchema);
