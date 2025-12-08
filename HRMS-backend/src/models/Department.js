import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true
  },
  type: {
    type: String,
    enum: ['Administrative', 'Technical', 'Support', 'Optional'],
    required: true
  },
  designationTemplate: {
    type: String,
    enum: ['ADMIN_CORE', 'ADMIN_CORE_WITH_ACCOUNTS_OFFICER', 'TECH_CORE'],
    default: 'ADMIN_CORE'
  },
  headOfDepartment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee'
  },
  description: {
    type: String
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

export default mongoose.model('Department', departmentSchema);
