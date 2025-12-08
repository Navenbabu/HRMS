import mongoose from 'mongoose';

const attendanceCorrectionSchema = new mongoose.Schema({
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
    attendanceDate: {
        type: Date,
        required: true
    },
    originalStatus: {
        type: String,
        required: true
    },
    requestedStatus: {
        type: String,
        enum: ['present', 'absent', 'late', 'half-day', 'on-leave'],
        required: true
    },
    requestedCheckIn: {
        type: Date
    },
    requestedCheckOut: {
        type: Date
    },
    reason: {
        type: String,
        required: true,
        minlength: [20, 'Reason must be at least 20 characters']
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending',
        required: true
    },
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    approvedAt: {
        type: Date
    },
    rejectionReason: {
        type: String
    }
}, {
    timestamps: true
});

// Indexes for performance
attendanceCorrectionSchema.index({ employee: 1, status: 1 });
attendanceCorrectionSchema.index({ status: 1, createdAt: -1 });
attendanceCorrectionSchema.index({ user: 1, attendanceDate: -1 });

// Validate that requestedCheckOut is after requestedCheckIn
attendanceCorrectionSchema.pre('save', function (next) {
    if (this.requestedCheckIn && this.requestedCheckOut) {
        if (this.requestedCheckOut <= this.requestedCheckIn) {
            return next(new Error('Check-out time must be after check-in time'));
        }
    }
    next();
});

const AttendanceCorrection = mongoose.model('AttendanceCorrection', attendanceCorrectionSchema);

export default AttendanceCorrection;
