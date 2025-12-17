import mongoose from 'mongoose';

const performanceGoalSchema = new mongoose.Schema({
    taskId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PerformanceTask',
        required: true
    },
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    progress: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },
    status: {
        type: String,
        enum: ['PENDING', 'IN_PROGRESS', 'SUBMITTED', 'UNDER_REVIEW', 'REVIEWED', 'REWORK'],
        default: 'PENDING'
    },
    selfRating: {
        type: Number,
        min: 1,
        max: 5
    },
    managerRating: {
        type: Number,
        min: 1,
        max: 5
    },
    finalRating: {
        type: Number,
        min: 1,
        max: 5
    },
    reportingManager: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    assignedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    submittedAt: {
        type: Date
    },
    reviewedAt: {
        type: Date
    },
    evidence: [{
        fileName: String,
        filePath: String,
        uploadedAt: { type: Date, default: Date.now },
        uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
    }],
    adminRemarks: {
        type: String,
        trim: true
    },
    adminOverride: {
        overriddenBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        overriddenAt: Date,
        previousRating: Number,
        reason: String
    },
    comments: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        text: { type: String, required: true },
        createdAt: { type: Date, default: Date.now }
    }],
    history: [{
        action: { type: String, required: true }, // e.g. 'PROGRESS_UPDATE', 'SUBMIT', 'REVIEW'
        changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        details: { type: String },
        timestamp: { type: Date, default: Date.now }
    }]
}, {
    timestamps: true
});

// Ensure one goal per task per employee
performanceGoalSchema.index({ taskId: 1, employee: 1 }, { unique: true });

export default mongoose.model('PerformanceGoal', performanceGoalSchema);
