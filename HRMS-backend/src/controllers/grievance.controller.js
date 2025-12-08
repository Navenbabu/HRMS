import Grievance from '../models/Grievance.js';

export const getGrievances = async (req, res, next) => {
  try {
    const { employeeId, status, priority } = req.query;
    const query = {};
    
    if (employeeId) query.employee = employeeId;
    if (status) query.status = status;
    if (priority) query.priority = priority;

    const grievances = await Grievance.find(query)
      .populate('employee', 'firstName lastName')
      .populate('assignedTo', 'username')
      .sort({ submittedDate: -1 });

    res.status(200).json({
      success: true,
      data: { grievances }
    });
  } catch (error) {
    next(error);
  }
};

export const submitGrievance = async (req, res, next) => {
  try {
    const grievance = await Grievance.create(req.body);
    res.status(201).json({
      success: true,
      data: grievance,
      message: 'Grievance submitted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const updateGrievanceStatus = async (req, res, next) => {
  try {
    const grievance = await Grievance.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    
    if (!grievance) {
      return res.status(404).json({ success: false, error: 'Grievance not found' });
    }

    res.status(200).json({
      success: true,
      data: grievance,
      message: 'Grievance status updated'
    });
  } catch (error) {
    next(error);
  }
};
