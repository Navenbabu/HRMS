import mongoose from 'mongoose';

const designationSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true, // Specific code per Dept_Role e.g. GAD_SO
    uppercase: true,
    trim: true
  },
  title: {
    type: String,
    required: true,
    // unique: true // Removed to allow "Section Officer" in multiple depts
  },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    required: true // Strictly link to Department
  },
  grade: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Grade',
    required: true // Strictly link to Pay Level
  },
  group: {
    type: String,
    enum: ['A', 'B', 'C'],
    required: true
  },
  category: {
    type: String,
    enum: ['Administrative', 'Technical', 'Support', 'Legal', 'Education', 'Health', 'Other'],
    required: true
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

export default mongoose.model('Designation', designationSchema);
