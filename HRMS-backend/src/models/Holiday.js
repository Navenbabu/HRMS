import mongoose from 'mongoose';

const holidaySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    date: {
        type: Date,
        required: true,
        unique: true
    },
    year: {
        type: Number,
        required: true
    },
    type: {
        type: String,
        enum: ['national', 'festival', 'other'],
        default: 'festival'
    },
    description: {
        type: String
    }
}, {
    timestamps: true
});

// Index for faster queries by year
holidaySchema.index({ year: 1 });

export default mongoose.model('Holiday', holidaySchema);
