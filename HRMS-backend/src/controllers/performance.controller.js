import PerformanceReview from '../models/PerformanceReview.js';

export const getReviews = async (req, res, next) => {
  try {
    const { employeeId, reviewerId, year } = req.query;
    const query = {};
    
    if (employeeId) query.employee = employeeId;
    if (reviewerId) query.reviewer = reviewerId;
    if (year) query.year = year;

    const reviews = await PerformanceReview.find(query)
      .populate('employee', 'firstName lastName')
      .populate('reviewer', 'username')
      .sort({ year: -1, reviewPeriod: 1 });

    res.status(200).json({
      success: true,
      data: { reviews }
    });
  } catch (error) {
    next(error);
  }
};

export const createReview = async (req, res, next) => {
  try {
    const review = await PerformanceReview.create({
      ...req.body,
      reviewer: req.user._id
    });
    res.status(201).json({
      success: true,
      data: review,
      message: 'Performance review created successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const updateReview = async (req, res, next) => {
  try {
    const review = await PerformanceReview.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    
    if (!review) {
      return res.status(404).json({ success: false, error: 'Review not found' });
    }

    res.status(200).json({
      success: true,
      data: review,
      message: 'Review updated successfully'
    });
  } catch (error) {
    next(error);
  }
};
