import PerformanceCycle from '../models/PerformanceCycle.js';
import Goal from '../models/Goal.js';
import PerformanceReview from '../models/PerformanceReview.js';
import User from '../models/User.js';

// --- Performance Cycles (Admin) ---

export const createCycle = async (req, res) => {
  try {
    const { title, startDate, endDate, description } = req.body;

    const cycle = new PerformanceCycle({
      title,
      startDate,
      endDate,
      description,
      createdBy: req.user._id
    });

    await cycle.save();
    res.status(201).json({ success: true, data: cycle });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCycles = async (req, res) => {
  try {
    const cycles = await PerformanceCycle.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: cycles });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getActiveCycle = async (req, res) => {
  try {
    const cycle = await PerformanceCycle.findOne({ status: 'ACTIVE' });
    if (!cycle) {
      return res.status(404).json({ success: false, message: 'No active performance cycle found' });
    }
    res.status(200).json({ success: true, data: cycle });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCycleStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const cycle = await PerformanceCycle.findById(id);
    if (!cycle) {
      return res.status(404).json({ success: false, message: 'Performance cycle not found' });
    }

    cycle.status = status;
    await cycle.save();

    res.status(200).json({ success: true, data: cycle });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllCycleReviews = async (req, res) => {
  try {
    const { id } = req.params;
    const reviews = await PerformanceReview.find({ cycle: id })
      .populate('employee', 'firstName lastName email designation department')
      .populate('reviewer', 'firstName lastName email')
      .populate('cycle', 'title status');

    res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- Goals (Employee/Manager) ---

export const addGoal = async (req, res) => {
  try {
    const { cycleId, title, description, category, weightage } = req.body;

    // Ensure cycle exists
    const cycle = await PerformanceCycle.findById(cycleId);
    if (!cycle) {
      return res.status(404).json({ success: false, message: 'Performance cycle not found' });
    }

    const goal = new Goal({
      user: req.user._id,
      cycle: cycleId,
      title,
      description,
      category,
      weightage
    });

    await goal.save();
    res.status(201).json({ success: true, data: goal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyGoals = async (req, res) => {
  try {
    const { cycleId } = req.query;
    const query = { user: req.user._id };
    if (cycleId) query.cycle = cycleId;

    const goals = await Goal.find(query).populate('cycle', 'title status');
    res.status(200).json({ success: true, data: goals });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateGoal = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const goal = await Goal.findOne({ _id: id, user: req.user._id });
    if (!goal) {
      return res.status(404).json({ success: false, message: 'Goal not found' });
    }

    Object.keys(updates).forEach(key => {
      // Prevent updating user or cycle
      if (key !== 'user' && key !== 'cycle') {
        goal[key] = updates[key];
      }
    });

    await goal.save();
    res.status(200).json({ success: true, data: goal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteGoal = async (req, res) => {
  try {
    const { id } = req.params;
    const goal = await Goal.findOneAndDelete({ _id: id, user: req.user._id });

    if (!goal) {
      return res.status(404).json({ success: false, message: 'Goal not found' });
    }

    res.status(200).json({ success: true, message: 'Goal deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// --- Reviews (Manager/Employee) ---

export const createReview = async (req, res) => {
  try {
    const { employeeId, cycleId } = req.body;

    // Check if review already exists
    const existingReview = await PerformanceReview.findOne({ employee: employeeId, cycle: cycleId });
    if (existingReview) {
      return res.status(400).json({ success: false, message: 'Review already exists for this cycle' });
    }

    // Get employee to find their manager
    const employee = await User.findById(employeeId);
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Employee not found' });
    }

    const review = new PerformanceReview({
      employee: employeeId,
      reviewer: employee.reportingManager || req.user._id, // Default to creator if no manager
      cycle: cycleId,
      status: 'DRAFT'
    });

    await review.save();
    res.status(201).json({ success: true, data: review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyReview = async (req, res) => {
  try {
    const { cycleId } = req.query;
    if (!cycleId) {
      return res.status(400).json({ success: false, message: 'Cycle ID is required' });
    }

    const review = await PerformanceReview.findOne({ employee: req.user._id, cycle: cycleId })
      .populate('reviewer', 'firstName lastName email')
      .populate('cycle', 'title status');

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    res.status(200).json({ success: true, data: review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSelfAssessment = async (req, res) => {
  try {
    const { id } = req.params;
    const { selfRating, selfComment } = req.body;

    const review = await PerformanceReview.findOne({ _id: id, employee: req.user._id });
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    review.selfRating = selfRating;
    review.selfComment = selfComment;
    review.status = 'SUBMITTED_BY_EMPLOYEE';
    review.submittedAt = new Date();

    await review.save();
    res.status(200).json({ success: true, data: review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getTeamReviews = async (req, res) => {
  try {
    const { cycleId } = req.query;
    // Find reviews where current user is the reviewer
    const reviews = await PerformanceReview.find({ reviewer: req.user._id, cycle: cycleId })
      .populate('employee', 'firstName lastName email designation department')
      .populate('cycle', 'title');

    res.status(200).json({ success: true, data: reviews });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const submitManagerReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { managerRating, managerComment, finalRating, feedback } = req.body;

    const review = await PerformanceReview.findOne({ _id: id, reviewer: req.user._id });
    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found or you are not the reviewer' });
    }

    review.managerRating = managerRating;
    review.managerComment = managerComment;
    review.finalRating = finalRating;
    review.feedback = feedback;
    review.status = 'FINALIZED';
    review.reviewedAt = new Date();
    review.finalizedAt = new Date();

    await review.save();
    res.status(200).json({ success: true, data: review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getReviewById = async (req, res) => {
  try {
    const { id } = req.params;
    const review = await PerformanceReview.findById(id)
      .populate('employee', 'firstName lastName email designation department')
      .populate('reviewer', 'firstName lastName email')
      .populate('cycle', 'title status');

    if (!review) {
      return res.status(404).json({ success: false, message: 'Review not found' });
    }

    res.status(200).json({ success: true, data: review });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
