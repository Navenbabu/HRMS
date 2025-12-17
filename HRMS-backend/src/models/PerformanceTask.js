import mongoose from 'mongoose';

const performanceTaskSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    assignees: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    startDate: {
        type: Date,
        required: true
    },
    dueDate: {
        type: Date,
        required: true
    },
    weight: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },
    visibility: {
        type: String,
        enum: ['PUBLIC', 'PRIVATE'],
        default: 'PRIVATE'
    },
    scoringMode: {
        type: String,
        enum: ['MANUAL', 'AUTO', 'HYBRID'],
        default: 'MANUAL'
    },
    description: {
        type: String,
        trim: true
    },
    taskType: {
        type: String,
        enum: ['GOAL', 'KPI', 'PROJECT', 'BEHAVIORAL'],
        default: 'GOAL'
    },
    priority: {
        type: String,
        enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
        default: 'MEDIUM'
    },
    department: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Department'
    },
    evidenceRequired: {
        type: Boolean,
        default: false
    },
    allowSelfRating: {
        type: Boolean,
        default: true
    },
    status: {
        type: String,
        enum: ['DRAFT', 'ACTIVE', 'COMPLETED', 'ARCHIVED', 'CLOSED'],
        default: 'ACTIVE'
    }
}, {
    timestamps: true
});

export default mongoose.model('PerformanceTask', performanceTaskSchema);
