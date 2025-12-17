import PerformanceReview from '../models/PerformanceReview.js'; // Ensure this is not conflicting or just ignore if not needed
import PerformanceTask from '../models/PerformanceTask.js';
import PerformanceGoal from '../models/PerformanceGoal.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import mongoose from 'mongoose';

// --- Tasks (Admin/Manager) ---

export const createTask = async (req, res) => {
    try {
        const {
            title, startDate, dueDate, weight, visibility, scoringMode, description, assignees,
            taskType, priority, department, evidenceRequired, allowSelfRating
        } = req.body;

        const task = new PerformanceTask({
            title,
            owner: req.user._id,
            startDate,
            dueDate,
            weight,
            visibility,
            scoringMode,
            description,
            taskType,
            priority,
            department,
            evidenceRequired,
            allowSelfRating,
            assignees: assignees || []
        });

        await task.save();

        // Auto-create goals for initial assignees
        if (assignees && assignees.length > 0) {
            // Fetch employee details to get reporting managers
            const Employee = (await import('../models/Employee.js')).default;
            const employees = await Employee.find({ user: { $in: assignees } }).select('user reportingManager');

            const goals = assignees.map(userId => {
                const empData = employees.find(e => e.user?.toString() === userId.toString());
                return {
                    taskId: task._id,
                    employee: userId,
                    reportingManager: empData?.reportingManager || null,
                    assignedBy: req.user._id,
                    status: 'PENDING',
                    history: [{
                        action: 'ASSIGNED',
                        changedBy: req.user._id,
                        details: 'Task assigned at creation'
                    }]
                };
            });

            // Insert goals and get the result for notifications
            const insertedGoals = await PerformanceGoal.insertMany(goals);

            const notifications = insertedGoals.map(goal => ({
                user: goal.employee,
                type: 'SYSTEM',
                title: 'New Performance Task Assigned',
                message: `You have been assigned a new task: ${title}`,
                entityType: 'PERFORMANCE_GOAL',
                entityId: goal._id.toString()
            }));
            await Notification.insertMany(notifications);
        } else {
            // No assignees, just save empty goals array
        }

        res.status(201).json({ success: true, data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getTasks = async (req, res) => {
    try {
        const Employee = (await import('../models/Employee.js')).default;

        let query = {};

        if (req.user.role === 'admin') {
            // Admin sees ALL tasks
            query = {};
        } else if (req.user.role === 'manager') {
            // Manager sees:
            // 1. Tasks they created
            // 2. Tasks assigned to their team
            const reports = await Employee.find({ reportingManager: req.user._id }).select('user');
            const reportUserIds = reports.map(e => e.user).filter(Boolean);

            query = {
                $or: [
                    { owner: req.user._id },                    // Tasks I created
                    { assignees: { $in: reportUserIds } }       // Tasks assigned to my team
                ]
            };
        } else {
            // Employee should not access this endpoint
            return res.status(403).json({ success: false, message: 'Unauthorized' });
        }

        // Get tasks without broken populate
        const tasks = await PerformanceTask.find(query)
            .populate('owner', 'username email role')
            .sort({ createdAt: -1 })
            .lean();

        // Manually join Employee data for assignees
        for (let task of tasks) {
            if (task.assignees && task.assignees.length > 0) {
                const employees = await Employee.find({
                    user: { $in: task.assignees }
                }).select('firstName lastName email user').lean();

                task.assigneesData = employees.map(emp => ({
                    _id: emp.user,
                    firstName: emp.firstName,
                    lastName: emp.lastName,
                    email: emp.email
                }));
            } else {
                task.assigneesData = [];
            }
        }

        res.status(200).json({ success: true, data: tasks });
    } catch (error) {
        console.error('getTasks error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getTaskById = async (req, res) => {
    try {
        const { id } = req.params;
        const Employee = (await import('../models/Employee.js')).default;

        const task = await PerformanceTask.findById(id)
            .populate('owner', 'username email role')
            .lean();

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        // Permission check: Admin or Owner
        if (req.user.role !== 'admin' && task.owner._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized to view this task' });
        }

        // Manually join Employee data for assignees
        if (task.assignees && task.assignees.length > 0) {
            const employees = await Employee.find({
                user: { $in: task.assignees }
            }).select('firstName lastName email user').lean();

            task.assigneesData = employees.map(emp => ({
                _id: emp.user,
                firstName: emp.firstName,
                lastName: emp.lastName,
                email: emp.email
            }));
        } else {
            task.assigneesData = [];
        }

        res.status(200).json({ success: true, data: task });
    } catch (error) {
        console.error('getTaskById error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const assignTask = async (req, res) => {
    try {
        const { id } = req.params;
        const { userIds } = req.body; // Array of user IDs to add

        const task = await PerformanceTask.findById(id);
        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        // Filter out potential duplicates already assigned
        const newAssignees = userIds.filter(uid => !task.assignees.includes(uid));

        if (newAssignees.length === 0) {
            return res.status(200).json({ success: true, message: 'Users already assigned', data: task });
        }

        task.assignees.push(...newAssignees);
        await task.save();

        // Create Goals for new assignees
        const Employee = (await import('../models/Employee.js')).default;
        const employees = await Employee.find({ user: { $in: newAssignees } }).select('user reportingManager');

        const goals = newAssignees.map(userId => {
            const empData = employees.find(e => e.user?.toString() === userId.toString());
            return {
                taskId: task._id,
                employee: userId,
                reportingManager: empData?.reportingManager || null,
                assignedBy: req.user._id,
                status: 'PENDING',
                history: [{
                    action: 'ASSIGNED',
                    changedBy: req.user._id,
                    details: 'Assigned to task'
                }]
            };
        });
        await PerformanceGoal.insertMany(goals);

        const insertedGoals = await PerformanceGoal.insertMany(goals);

        // Notifications with entity linking
        const notifications = insertedGoals.map(goal => ({
            user: goal.employee,
            type: 'SYSTEM',
            title: 'New Performance Task Assigned',
            message: `You have been assigned a new task: ${task.title}`,
            entityType: 'PERFORMANCE_GOAL',
            entityId: goal._id.toString()
        }));
        await Notification.insertMany(notifications);

        res.status(200).json({ success: true, data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getTaskAssignees = async (req, res) => {
    try {
        let query = { status: 'active', isDeleted: false };
        let users = [];

        if (req.user.role === 'admin' || req.user.role === 'hr_admin') {
            const Employee = (await import('../models/Employee.js')).default;
            const employees = await Employee.find(query)
                .select('firstName lastName email designation department user')
                .populate('designation', 'title')
                .populate('department', 'name')
                .populate('user', '_id');

            users = employees.map(emp => ({
                _id: emp.user?._id,
                firstName: emp.firstName,
                lastName: emp.lastName,
                email: emp.email,
                designation: emp.designation?.title || 'N/A',
                department: emp.department?.name || 'N/A'
            })).filter(u => u._id);

        } else if (req.user.role === 'manager') {
            const Employee = (await import('../models/Employee.js')).default;
            const employees = await Employee.find({
                ...query,
                reportingManager: req.user._id
            })
                .select('firstName lastName email designation department user')
                .populate('designation', 'title')
                .populate('department', 'name')
                .populate('user', '_id');

            users = employees.map(emp => ({
                _id: emp.user?._id,
                firstName: emp.firstName,
                lastName: emp.lastName,
                email: emp.email,
                designation: emp.designation?.title || 'N/A',
                department: emp.department?.name || 'N/A'
            })).filter(u => u._id);
        }

        res.status(200).json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ---// Goals (Employee/Manager) ---

export const getGoalById = async (req, res) => {
    try {
        const { id } = req.params;
        const goal = await PerformanceGoal.findById(id)
            .populate('taskId')
            .populate('employee', 'firstName lastName email');

        if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });
        // Add auth check here (task owner, employee, or manager)

        res.status(200).json({ success: true, data: goal });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getMyGoals = async (req, res) => {
    try {
        const goals = await PerformanceGoal.find({ employee: req.user._id })
            .populate({
                path: 'taskId',
                select: 'title description dueDate weight'
            })
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, data: goals });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getTeamGoals = async (req, res) => {
    try {
        const { taskId } = req.query;

        let query = {};

        // If admin, show all goals. If manager, show only team goals
        if (req.user.role !== 'admin') {
            // Find employees who report to this user
            const Employee = (await import('../models/Employee.js')).default;
            const reports = await Employee.find({ reportingManager: req.user._id }).select('user');
            const reportUserIds = reports.map(emp => emp.user).filter(Boolean);

            if (reportUserIds.length === 0) {
                return res.status(200).json({ success: true, data: [] });
            }

            query.employee = { $in: reportUserIds };
        }

        // Filter by specific task if provided
        if (taskId) {
            if (!mongoose.Types.ObjectId.isValid(taskId)) {
                return res.status(400).json({ success: false, message: 'Invalid Task ID format' });
            }
            query.taskId = taskId;
        }

        // Find goals
        const goals = await PerformanceGoal.find(query)
            .populate('employee', 'firstName lastName email')
            .populate('taskId', 'title dueDate taskType priority status')
            .sort({ status: 1, createdAt: -1 }); // Pending first, then newest

        res.status(200).json({ success: true, data: goals });
    } catch (error) {
        console.error('getTeamGoals error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

export const updateGoalProgress = async (req, res) => {
    try {
        const { id } = req.params;
        const { progress, comment } = req.body;

        const goal = await PerformanceGoal.findOne({ _id: id, employee: req.user._id });
        if (!goal) {
            return res.status(404).json({ success: false, message: 'Goal not found or unauthorized' });
        }

        // Allow editing in PENDING, IN_PROGRESS, and REWORK states only
        if (goal.status === 'SUBMITTED' || goal.status === 'UNDER_REVIEW' || goal.status === 'REVIEWED') {
            return res.status(400).json({ success: false, message: 'Cannot update submitted/reviewed goal. Wait for manager feedback.' });
        }

        // Update progress
        if (progress !== undefined) goal.progress = progress;

        // Add status update if started
        if (goal.status === 'PENDING' && progress > 0) {
            goal.status = 'IN_PROGRESS';
        }

        // Move from REWORK back to IN_PROGRESS when employee updates
        if (goal.status === 'REWORK' && progress !== undefined) {
            goal.status = 'IN_PROGRESS';
        }

        // Add comment/history
        if (comment) {
            goal.comments.push({
                user: req.user._id,
                text: comment
            });
        }

        goal.history.push({
            action: 'PROGRESS_UPDATE',
            changedBy: req.user._id,
            details: `Progress updated to ${progress}%`
        });

        await goal.save();
        res.status(200).json({ success: true, data: goal });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const submitGoal = async (req, res) => {
    try {
        const { id } = req.params;
        const { selfRating, comment } = req.body;

        const goal = await PerformanceGoal.findOne({ _id: id, employee: req.user._id });
        if (!goal) {
            return res.status(404).json({ success: false, message: 'Goal not found' });
        }

        // Check if goal can be submitted
        if (goal.status === 'SUBMITTED' || goal.status === 'UNDER_REVIEW' || goal.status === 'REVIEWED') {
            return res.status(400).json({ success: false, message: 'Goal already submitted or reviewed' });
        }

        goal.selfRating = selfRating;
        goal.status = 'UNDER_REVIEW';  // Changed from SUBMITTED to UNDER_REVIEW
        goal.submittedAt = new Date();
        if (comment) {
            goal.comments.push({ user: req.user._id, text: comment });
        }

        goal.history.push({
            action: 'SUBMITTED',
            changedBy: req.user._id,
            details: `Goal submitted with self rating ${selfRating || 'N/A'}`
        });

        await goal.save();

        // Notify Manager with entity linking
        const employee = await User.findById(req.user._id);
        if (employee && employee.reportingManager) {
            await Notification.create({
                user: employee.reportingManager,
                type: 'SYSTEM',
                title: 'Goal Submitted for Review',
                message: `${employee.firstName} ${employee.lastName} has submitted a goal for review.`,
                entityType: 'PERFORMANCE_GOAL',
                entityId: goal._id.toString()
            });
        }
        res.status(200).json({ success: true, data: goal });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const reviewGoal = async (req, res) => {
    try {
        const { id } = req.params;
        const { action, managerRating, finalRating, comment, rejectionReason } = req.body;

        // action can be: 'APPROVE', 'REJECT', 'REWORK'
        const goal = await PerformanceGoal.findById(id).populate('employee');
        if (!goal) {
            return res.status(404).json({ success: false, message: 'Goal not found' });
        }

        // Permission check
        const employee = await User.findById(goal.employee._id);
        if (employee.reportingManager?.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized to review this goal' });
        }

        // Process based on action
        if (action === 'APPROVE') {
            goal.managerRating = managerRating;
            goal.finalRating = finalRating || managerRating; // Use managerRating if finalRating not provided
            goal.status = 'REVIEWED';
            goal.reviewedAt = new Date();

            if (comment) {
                goal.comments.push({ user: req.user._id, text: comment });
            }

            goal.history.push({
                action: 'REVIEWED',
                changedBy: req.user._id,
                details: `Manager rated: ${managerRating}, Final: ${goal.finalRating}`
            });

            // Notify Employee
            await Notification.create({
                user: goal.employee._id,
                type: 'SYSTEM',
                title: 'Goal Reviewed',
                message: `Your goal has been reviewed and approved.`,
                entityType: 'PERFORMANCE_GOAL',
                entityId: goal._id.toString()
            });

        } else if (action === 'REJECT' || action === 'REWORK') {
            // Send goal back to employee for rework
            goal.status = 'REWORK';

            if (comment || rejectionReason) {
                goal.comments.push({
                    user: req.user._id,
                    text: rejectionReason || comment
                });
            }

            goal.history.push({
                action: 'REWORK_REQUESTED',
                changedBy: req.user._id,
                details: `Rework requested: ${rejectionReason || comment || 'No reason provided'}`
            });

            // Notify Employee
            await Notification.create({
                user: goal.employee._id,
                type: 'SYSTEM',
                title: 'Goal Requires Rework',
                message: `Your goal has been sent back for rework. Please review the manager's comments.`,
                entityType: 'PERFORMANCE_GOAL',
                entityId: goal._id.toString()
            });

        } else {
            return res.status(400).json({ success: false, message: 'Invalid action. Use APPROVE, REJECT, or REWORK' });
        }

        await goal.save();
        res.status(200).json({ success: true, data: goal });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- Evidence Upload ---
export const uploadEvidence = async (req, res) => {
    try {
        const { id } = req.params;
        const { fileName, filePath } = req.body; // Assume file already uploaded via document service

        const goal = await PerformanceGoal.findOne({ _id: id, employee: req.user._id });
        if (!goal) {
            return res.status(404).json({ success: false, message: 'Goal not found or unauthorized' });
        }

        if (goal.status === 'REVIEWED') {
            return res.status(400).json({ success: false, message: 'Cannot upload evidence to reviewed goal' });
        }

        goal.evidence.push({
            fileName,
            filePath,
            uploadedBy: req.user._id
        });

        goal.history.push({
            action: 'EVIDENCE_UPLOADED',
            changedBy: req.user._id,
            details: `Uploaded evidence: ${fileName}`
        });

        await goal.save();
        res.status(200).json({ success: true, data: goal });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- Admin Override Rating ---
export const adminOverrideRating = async (req, res) => {
    try {
        const { id } = req.params;
        const { finalRating, remarks } = req.body;

        const goal = await PerformanceGoal.findById(id);
        if (!goal) {
            return res.status(404).json({ success: false, message: 'Goal not found' });
        }

        // Store previous rating
        const previousRating = goal.finalRating;

        goal.adminOverride = {
            overriddenBy: req.user._id,
            overriddenAt: new Date(),
            previousRating,
            reason: remarks
        };
        goal.finalRating = finalRating;
        goal.adminRemarks = remarks;

        goal.history.push({
            action: 'ADMIN_OVERRIDE',
            changedBy: req.user._id,
            details: `Admin overrode rating from ${previousRating || 'none'} to ${finalRating}. Reason: ${remarks}`
        });

        await goal.save();
        res.status(200).json({ success: true, data: goal });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- Close Task (Admin Only) ---
export const closeTask = async (req, res) => {
    try {
        const { id } = req.params;

        const task = await PerformanceTask.findById(id);
        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        task.status = 'CLOSED';
        await task.save();

        // Optionally lock all associated goals (prevent further edits)
        // For now, closed task status serves as a flag

        res.status(200).json({ success: true, message: 'Task closed successfully', data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- Performance Reports ---
export const getPerformanceReport = async (req, res) => {
    try {
        const { department, employeeId, startDate, endDate } = req.query;

        const query = {};

        // If not admin, managers can only see their team
        if (req.user.role !== 'admin') {
            const reports = await User.find({ reportingManager: req.user._id }).select('_id');
            const reportIds = reports.map(r => r._id);
            query.employee = { $in: reportIds };
        }

        if (employeeId) {
            query.employee = employeeId;
        }

        // Populate task to filter by department
        const goals = await PerformanceGoal.find(query)
            .populate({
                path: 'taskId',
                select: 'title department taskType dueDate'
            })
            .populate('employee', 'firstName lastName email')
            .populate('reportingManager', 'firstName lastName');

        // Filter by department if specified
        let filteredGoals = goals;
        if (department) {
            filteredGoals = goals.filter(g => g.taskId?.department?.toString() === department);
        }

        // Calculate statistics
        const total = filteredGoals.length;
        const reviewed = filteredGoals.filter(g => g.status === 'REVIEWED').length;
        const inProgress = filteredGoals.filter(g => g.status === 'IN_PROGRESS' || g.status === 'PENDING').length;
        const avgProgress = filteredGoals.reduce((sum, g) => sum + g.progress, 0) / (total || 1);
        const avgRating = filteredGoals
            .filter(g => g.finalRating)
            .reduce((sum, g) => sum + g.finalRating, 0) / (reviewed || 1);

        res.status(200).json({
            success: true,
            data: {
                goals: filteredGoals,
                statistics: {
                    total,
                    reviewed,
                    inProgress,
                    avgProgress: avgProgress.toFixed(2),
                    avgRating: avgRating.toFixed(2)
                }
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- Export Performance Data ---
export const exportPerformanceData = async (req, res) => {
    try {
        const goals = await PerformanceGoal.find()
            .populate('taskId', 'title taskType')
            .populate('employee', 'firstName lastName email')
            .populate('reportingManager', 'firstName lastName')
            .lean();

        // Convert to simple format for export
        const exportData = goals.map(g => ({
            employee: `${g.employee?.firstName} ${g.employee?.lastName}`,
            email: g.employee?.email,
            task: g.taskId?.title,
            taskType: g.taskId?.taskType,
            progress: g.progress,
            status: g.status,
            selfRating: g.selfRating || 'N/A',
            managerRating: g.managerRating || 'N/A',
            finalRating: g.finalRating || 'N/A',
            submittedAt: g.submittedAt || 'N/A',
            reviewedAt: g.reviewedAt || 'N/A'
        }));

        res.status(200).json({ success: true, data: exportData });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- Delete Task (Admin/Owner Only) ---
export const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;

        const task = await PerformanceTask.findById(id);
        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        // Permission check: Admin or Owner only
        if (req.user.role !== 'admin' && task.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ success: false, message: 'Not authorized to delete this task' });
        }

        // Delete associated goals
        await PerformanceGoal.deleteMany({ taskId: task._id });

        // Delete associated notifications
        await Notification.deleteMany({
            entityType: 'PERFORMANCE_GOAL',
            entityId: { $in: await PerformanceGoal.find({ taskId: task._id }).distinct('_id') }
        });

        // Delete the task
        await task.deleteOne();

        res.status(200).json({ success: true, message: 'Task and associated goals deleted successfully' });
    } catch (error) {
        console.error('deleteTask error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};
