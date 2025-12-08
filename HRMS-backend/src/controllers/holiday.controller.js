import Holiday from '../models/Holiday.js';

// Get holidays (filtered by year)
export const getHolidays = async (req, res, next) => {
    try {
        const year = req.query.year || new Date().getFullYear();
        const holidays = await Holiday.find({ year }).sort({ date: 1 });

        res.status(200).json({
            success: true,
            data: holidays
        });
    } catch (error) {
        next(error);
    }
};

// Add holiday (Admin only)
export const addHoliday = async (req, res, next) => {
    try {
        const { name, date, type, description } = req.body;
        const year = new Date(date).getFullYear();

        const holiday = await Holiday.create({
            name,
            date,
            year,
            type,
            description
        });

        res.status(201).json({
            success: true,
            data: holiday,
            message: 'Holiday added successfully'
        });
    } catch (error) {
        next(error);
    }
};

// Delete holiday
export const deleteHoliday = async (req, res, next) => {
    try {
        await Holiday.findByIdAndDelete(req.params.id);
        res.status(200).json({
            success: true,
            message: 'Holiday deleted successfully'
        });
    } catch (error) {
        next(error);
    }
};
