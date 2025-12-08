import mongoose from 'mongoose';

const gradeSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    unique: true
  },
  group: {
    type: String,
    enum: ['A', 'B', 'C'],
    required: true
  },
  isFixed: {
    type: Boolean,
    default: false // For Level 17 fixed pay
  },
  level: {
    type: Number,
    required: true
  },
  minSalary: {
    type: Number,
    required: true
  },
  maxSalary: {
    type: Number,
    required: true
  },
  description: {
    type: String
  },
  benefits: [{
    type: String
  }],
  defaultSalaryStructure: {
    baseSalary: { type: Number, default: 0 },
    hra: { type: Number, default: 0 },
    da: { type: Number, default: 0 },
    specialAllowance: { type: Number, default: 0 },
    providentFund: { type: Number, default: 0 },
    professionalTax: { type: Number, default: 0 }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

export default mongoose.model('Grade', gradeSchema);
