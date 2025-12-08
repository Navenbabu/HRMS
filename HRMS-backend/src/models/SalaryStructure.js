import mongoose from 'mongoose';

const salaryStructureSchema = new mongoose.Schema({
    employee: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Employee',
        required: true,
        unique: true
    },
    baseSalary: { type: Number, required: true, default: 0 },
    hra: { type: Number, required: true, default: 0 }, // House Rent Allowance
    da: { type: Number, required: true, default: 0 },  // Dearness Allowance
    specialAllowance: { type: Number, required: true, default: 0 },
    travelAllowance: { type: Number, default: 0 },
    medicalAllowance: { type: Number, default: 0 },

    // Deductions Config (Fixed amounts or percentages could be added later, currently manually set fixed)
    providentFund: { type: Number, default: 0 },
    professionalTax: { type: Number, default: 0 },

    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

export default mongoose.model('SalaryStructure', salaryStructureSchema);
