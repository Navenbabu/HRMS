import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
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
  date: {
    type: Date,
    required: true,
    index: true
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'late', 'half-day', 'on-leave'],
    required: true,
    default: 'present'
  },
  checkInTime: {
    type: Date,
    default: null
  },
  checkOutTime: {
    type: Date,
    default: null
  },
  workingHours: {
    type: Number,
    default: 0,
    min: 0
  },
  totalHours: {
    type: Number,
    default: 0,
    min: 0
  },
  breakDuration: {
    type: Number,
    default: 0,
    min: 0
  },
  remarks: {
    type: String,
    default: ''
  },
  location: {
    latitude: Number,
    longitude: Number,
    address: String
  },
  isManualEntry: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Compound index: one attendance record per employee per day
attendanceSchema.index({ employee: 1, date: 1 }, { unique: true });
attendanceSchema.index({ user: 1, date: -1 });
attendanceSchema.index({ date: 1, status: 1 });

// Pre-save hook to calculate working hours
attendanceSchema.pre('save', function (next) {
  if (this.checkInTime && this.checkOutTime) {
    const diffMs = this.checkOutTime - this.checkInTime;
    const diffHours = diffMs / (1000 * 60 * 60);

    // Set Total Hours (Gross)
    this.totalHours = parseFloat(diffHours.toFixed(2));

    // Smart Lunch Break Deduction
    // Only deduct 1 hour if total work duration > 5 hours
    const shouldDeductLunch = diffHours > 5;
    const deduction = shouldDeductLunch ? 1 : 0;

    this.breakDuration = deduction;

    // Set Net Working Hours
    this.workingHours = parseFloat(Math.max(0, diffHours - deduction).toFixed(2));
  }
  next();
});

// Pre-save hook to set status based on check-in time
attendanceSchema.pre('save', function (next) {
  if (this.checkInTime && !this.isManualEntry) {
    const checkInHour = this.checkInTime.getHours();
    const checkInMinute = this.checkInTime.getMinutes();

    // Standard work start time: 10:00 AM
    // Grace period: 15 minutes
    if (checkInHour > 10 || (checkInHour === 10 && checkInMinute > 15)) {
      this.status = 'late';
    } else {
      this.status = 'present';
    }
  }
  next();
});

const Attendance = mongoose.model('Attendance', attendanceSchema);

export default Attendance;
