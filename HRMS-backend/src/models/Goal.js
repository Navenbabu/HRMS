import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    cycle: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'PerformanceCycle',
        required: true
    },
    title: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    category: {
        type: String,
        enum: ['PROFESSIONAL', 'PERSONAL', 'PROJECT', 'LEARNING'],
        default: 'PROFESSIONAL'
    },
    status: {
        type: String,
        enum: ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'],
        default: 'PENDING'
    },
    progress: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },
    weightage: {
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },
    managerComment: {
        type: String,
        trim: true
    }
}, {
    timestamps: true
});

// Compound index to ensure unique goal titles for a user within a cycle (optional but good practice)
// goalSchema.index({ user: 1, cycle: 1, title: 1 }, { unique: true });

export default mongoose.model('Goal', goalSchema);
