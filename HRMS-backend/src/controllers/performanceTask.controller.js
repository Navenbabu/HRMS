import PerformanceReview from '../models/PerformanceReview.js'; // Ensure this is not conflicting or just ignore if not needed
import PerformanceTask from '../models/PerformanceTask.js';
import PerformanceGoal from '../models/PerformanceGoal.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

// --- Tasks (Admin/Manager) ---

export const createTask = async (req, res) => {
    try {
        const { title, startDate, dueDate, weight, visibility, scoringMode, description, assignees } = req.body;

        const task = new PerformanceTask({
            title,
            owner: req.user._id, // The creator is the owner
            startDate,
            dueDate,
            weight,
            visibility,
            scoringMode,
            description,
            assignees: assignees || []
        });

        await task.save();

        // Auto-create goals for initial assignees
        if (assignees && assignees.length > 0) {
            const goals = assignees.map(userId => ({
                taskId: task._id,
                employee: userId,
                status: 'PENDING',
                history: [{
                    action: 'ASSIGNED',
                    changedBy: req.user._id,
                    details: 'Task assigned at creation'
                }]
            }));
            await PerformanceGoal.insertMany(goals);

            // Notifications
            const notifications = assignees.map(userId => ({
                user: userId,
                type: 'SYSTEM',
                title: 'New Performance Task Assigned',
                message: `You have been assigned a new task: ${title}`,
                entityType: 'NONE'
            }));
            await Notification.insertMany(notifications);
        }

        res.status(201).json({ success: true, data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getTasks = async (req, res) => {
    try {
        // If Admin, see all. If Manager, see created by self. If Employee, see public or assigned?
        // For simplicity: Owners see their tasks. Admin sees all? Let's stick to owner for now.
        // Enhanced logic: Admin sees all, Managers see own.

        let query = {};
        if (req.user.role !== 'admin') {
            query = { owner: req.user._id };
        }

        const tasks = await PerformanceTask.find(query)
            .populate('assignees', 'firstName lastName email')
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, data: tasks });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getTaskById = async (req, res) => {
    try {
        const { id } = req.params;
        const task = await PerformanceTask.findById(id).populate('assignees', 'firstName lastName email');

        if (!task) {
            return res.status(404).json({ success: false, message: 'Task not found' });
        }

        // Check permission? (Owner or Admin)

        res.status(200).json({ success: true, data: task });
    } catch (error) {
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
        const goals = newAssignees.map(userId => ({
            taskId: task._id,
            employee: userId,
            status: 'PENDING',
            history: [{
                action: 'ASSIGNED',
                changedBy: req.user._id,
                details: 'Assigned to task'
            }]
        }));
        await PerformanceGoal.insertMany(goals);

        // Notifications
        const notifications = newAssignees.map(userId => ({
            user: userId,
            type: 'SYSTEM',
            title: 'New Performance Task Assigned',
            message: `You have been assigned a new task: ${task.title}`,
            entityType: 'NONE' // Could add performance type if supported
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
        // Find employees who report to this user
        const reports = await User.find({ reportingManager: req.user._id }).select('_id');
        const reportIds = reports.map(r => r._id);

        // Find goals belonging to these employees
        const goals = await PerformanceGoal.find({ employee: { $in: reportIds } })
            .populate('employee', 'firstName lastName email designation')
            .populate('taskId', 'title dueDate')
            .sort({ status: 1 }); // Pending first

        res.status(200).json({ success: true, data: goals });
    } catch (error) {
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

        if (goal.status === 'SUBMITTED' || goal.status === 'REVIEWED') {
            return res.status(400).json({ success: false, message: 'Cannot update submitted/reviewed goal' });
        }

        // Update progress
        if (progress !== undefined) goal.progress = progress;

        // Add status update if started
        if (goal.status === 'PENDING' && progress > 0) {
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

        goal.selfRating = selfRating;
        goal.status = 'SUBMITTED';
        if (comment) {
            goal.comments.push({ user: req.user._id, text: comment });
        }

        goal.history.push({
            action: 'SUBMITTED',
            changedBy: req.user._id,
            details: `Goal submitted with self rating ${selfRating}`
        });

        await goal.save();

        // Notify Manager
        const employee = await User.findById(req.user._id);
        if (employee && employee.reportingManager) {
            await Notification.create({
                user: employee.reportingManager,
                type: 'SYSTEM',
                title: 'Goal Submitted for Review',
                message: `${employee.firstName} ${employee.lastName} has submitted a goal for review.`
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
        const { managerRating, finalRating, comment } = req.body;

        // TODO: Verify user is manager of the goal's employee
        // For now assuming the caller has permission checked via middleware or knowing functionality
        // Better: Fetch goal, check employee -> manager

        const goal = await PerformanceGoal.findById(id).populate('employee');
        if (!goal) {
            return res.status(404).json({ success: false, message: 'Goal not found' });
        }

        // Basic permission check (assuming req.user populated)
        const employee = await User.findById(goal.employee._id);
        if (employee.reportingManager?.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Not authorized to review this goal' });
        }

        goal.managerRating = managerRating;
        goal.finalRating = finalRating; // Or auto-calc
        goal.status = 'REVIEWED';

        if (comment) {
            goal.comments.push({ user: req.user._id, text: comment });
        }

        goal.history.push({
            action: 'REVIEWED',
            changedBy: req.user._id,
            details: `Manager rated: ${managerRating}, Final: ${finalRating}`
        });

        await goal.save();

        // Notify Employee
        await Notification.create({
            user: goal.employee._id,
            type: 'SYSTEM',
            title: 'Goal Reviewed',
            message: `Your goal "${goal.taskId?.title || 'task'}" has been reviewed.`
        });
        res.status(200).json({ success: true, data: goal });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
