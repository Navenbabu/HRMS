import Claim from '../models/Claim.js';
import Employee from '../models/Employee.js';
import ClaimCategory from '../models/ClaimCategory.js';
import { notifyClaimStatusChange, notifyClaimSubmitted } from '../utils/notification.helper.js';

const buildReceiptPayload = (files = []) =>
  files.map((file) => ({
    fileName: file.filename,
    fileUrl: `/uploads/${file.filename}`,
    fileSize: file.size,
    mimeType: file.mimetype
  }));

const findEmployeeForUser = async (userId) => {
  const employee = await Employee.findOne({ user: userId, isDeleted: false });
  if (!employee) {
    throw new Error('Employee profile not found for user');
  }
  return employee;
};

const isOwner = (claim, userId) => {
  const claimUserId = claim?.user?._id ? claim.user._id.toString() : claim.user?.toString();
  return claimUserId === userId.toString();
};

export const getClaims = async (req, res, next) => {
  try {
    const { status, category, employeeId } = req.query;
    const query = { isDeleted: false };

    // If employeeId is provided in query AND user is admin/manager, filter by that employee
    if (employeeId && (req.user.role === 'admin' || req.user.role === 'hr_admin' || req.user.role === 'manager')) {
      query.employee = employeeId;
    } else {
      // For all users, try to find their employee profile
      // If they don't have one (e.g., pure admin accounts), return empty array
      try {
        const employee = await findEmployeeForUser(req.user._id);
        query.employee = employee._id;
      } catch (error) {
        // User doesn't have an employee profile, return empty claims
        return res.json({ success: true, data: [] });
      }
    }

    if (status) query.status = status;
    if (category) query.category = category;

    const claims = await Claim.find(query)
      .populate('employee', 'firstName lastName employeeId')
      .populate('user', 'username email')
      .populate('approvedBy', 'username email')
      .populate('rejectedBy', 'username email')
      .sort({ claimDate: -1, createdAt: -1 });

    res.json({ success: true, data: claims });
  } catch (error) {
    next(error);
  }
};

export const getClaimsApprovals = async (req, res, next) => {
  try {
    // Managers see only their reporters' submitted claims; hr_admin/admin can see all submitted.
    const { status = 'submitted' } = req.query;
    const statusFilter = status || 'submitted';

    const query = {
      isDeleted: false,
      status: statusFilter
    };

    if (req.user.role === 'manager') {
      const team = await Employee.find({ reportingManager: req.user._id, isDeleted: false }).select('_id');
      const teamIds = team.map((e) => e._id);
      query.employee = { $in: teamIds.length ? teamIds : [null] };
    }

    const claims = await Claim.find(query)
      .populate('employee', 'firstName lastName employeeId reportingManager')
      .populate('user', 'username email')
      .populate('approvedBy', 'username email')
      .populate('rejectedBy', 'username email')
      .sort({ claimDate: -1, createdAt: -1 });

    res.json({ success: true, data: claims });
  } catch (error) {
    next(error);
  }
};

export const getClaimsAdmin = async (req, res, next) => {
  try {
    const { status, category, employeeId } = req.query;
    const query = { isDeleted: false };
    if (status) query.status = status;
    if (category) query.category = category;
    if (employeeId) query.employee = employeeId;

    const claims = await Claim.find(query)
      .populate('employee', 'firstName lastName employeeId reportingManager')
      .populate('user', 'username email')
      .populate('approvedBy', 'username email')
      .populate('rejectedBy', 'username email')
      .sort({ claimDate: -1, createdAt: -1 });

    res.json({ success: true, data: claims });
  } catch (error) {
    next(error);
  }
};

export const getCategories = async (req, res, next) => {
  try {
    const categories = await ClaimCategory.find({ isActive: true }).sort({ name: 1 });
    res.json({ success: true, data: categories });
  } catch (error) {
    next(error);
  }
};

export const getClaimById = async (req, res, next) => {
  try {
    const claim = await Claim.findById(req.params.id)
      .populate('employee', 'firstName lastName employeeId')
      .populate('user', 'username email')
      .populate('approvedBy', 'username email')
      .populate('rejectedBy', 'username email');

    if (!claim || claim.isDeleted) {
      return res.status(404).json({ success: false, error: 'Claim not found' });
    }

    const owner = isOwner(claim, req.user._id);
    const isElevated = ['manager', 'hr_admin', 'admin'].includes(req.user.role);
    if (req.user.role === 'employee' && !owner) {
      return res.status(403).json({ success: false, error: 'Not authorized to view this claim' });
    }

    res.json({ success: true, data: claim });
  } catch (error) {
    next(error);
  }
};

export const createClaim = async (req, res, next) => {
  try {
    const employee = await findEmployeeForUser(req.user._id);
    const receipts = buildReceiptPayload(req.files);

    const claim = await Claim.create({
      ...req.body,
      employee: employee._id,
      user: req.user._id,
      receipts
    });

    res.status(201).json({
      success: true,
      data: claim,
      message: 'Claim created successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const updateClaim = async (req, res, next) => {
  try {
    const claim = await Claim.findById(req.params.id);

    if (!claim || claim.isDeleted) {
      return res.status(404).json({ success: false, error: 'Claim not found' });
    }

    if (!['draft', 'submitted'].includes(claim.status)) {
      return res.status(400).json({ success: false, error: 'Only pending claims can be updated' });
    }

    if (req.user.role === 'employee' && !isOwner(claim, req.user._id)) {
      return res.status(403).json({ success: false, error: 'Not authorized to update this claim' });
    }

    const receipts = claim.receipts.concat(buildReceiptPayload(req.files));

    Object.assign(claim, {
      ...req.body,
      receipts
    });

    await claim.save();

    res.json({ success: true, data: claim, message: 'Claim updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const submitClaim = async (req, res, next) => {
  try {
    const claim = await Claim.findById(req.params.id);
    if (!claim || claim.isDeleted) {
      return res.status(404).json({ success: false, error: 'Claim not found' });
    }

    if (claim.status !== 'draft') {
      return res.status(400).json({ success: false, error: 'Only draft claims can be submitted' });
    }

    if (req.user.role === 'employee' && !isOwner(claim, req.user._id)) {
      return res.status(403).json({ success: false, error: 'Not authorized to submit this claim' });
    }

    claim.status = 'submitted';
    claim.submittedDate = new Date();

    await claim.save();

    // Notify manager/admins of new submission
    const employee = await Employee.findById(claim.employee).select('reportingManager');
    notifyClaimSubmitted(claim, employee).catch((err) =>
      console.error('Failed to send claim submission notification:', err)
    );

    res.json({ success: true, data: claim, message: 'Claim submitted successfully' });
  } catch (error) {
    next(error);
  }
};

export const approveClaim = async (req, res, next) => {
  try {
    const claim = await Claim.findById(req.params.id);
    if (!claim || claim.isDeleted) {
      return res.status(404).json({ success: false, error: 'Claim not found' });
    }

    if (!['submitted', 'rejected'].includes(claim.status)) {
      return res.status(400).json({ success: false, error: 'Only submitted claims can be approved' });
    }

    claim.status = 'approved';
    claim.approvedBy = req.user._id;
    claim.approvedDate = new Date();
    claim.rejectedBy = undefined;
    claim.rejectedDate = undefined;
    claim.rejectionReason = undefined;

    await claim.save();

    // Fire-and-forget notification – do not block response if it fails.
    notifyClaimStatusChange(claim, 'approved').catch((err) =>
      console.error('Failed to send claim approval notification:', err)
    );

    res.json({ success: true, data: claim, message: 'Claim approved' });
  } catch (error) {
    next(error);
  }
};

export const rejectClaim = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const claim = await Claim.findById(req.params.id);
    if (!claim || claim.isDeleted) {
      return res.status(404).json({ success: false, error: 'Claim not found' });
    }

    if (claim.status !== 'submitted') {
      return res.status(400).json({ success: false, error: 'Only submitted claims can be rejected' });
    }

    claim.status = 'rejected';
    claim.rejectedBy = req.user._id;
    claim.rejectedDate = new Date();
    claim.rejectionReason = reason || 'No reason provided';

    await claim.save();

    notifyClaimStatusChange(claim, 'rejected').catch((err) =>
      console.error('Failed to send claim rejection notification:', err)
    );

    res.json({ success: true, data: claim, message: 'Claim rejected' });
  } catch (error) {
    next(error);
  }
};

export const markAsPaid = async (req, res, next) => {
  try {
    const { paymentReference } = req.body;
    const claim = await Claim.findById(req.params.id);

    if (!claim || claim.isDeleted) {
      return res.status(404).json({ success: false, error: 'Claim not found' });
    }

    if (claim.status !== 'approved') {
      return res.status(400).json({ success: false, error: 'Only approved claims can be marked as paid' });
    }

    claim.status = 'paid';
    claim.paidDate = new Date();
    claim.paymentReference = paymentReference || undefined;

    await claim.save();

    notifyClaimStatusChange(claim, 'paid').catch((err) =>
      console.error('Failed to send claim paid notification:', err)
    );

    res.json({ success: true, data: claim, message: 'Claim marked as paid' });
  } catch (error) {
    next(error);
  }
};

export const deleteClaim = async (req, res, next) => {
  try {
    const claim = await Claim.findById(req.params.id);
    if (!claim || claim.isDeleted) {
      return res.status(404).json({ success: false, error: 'Claim not found' });
    }

    if (req.user.role === 'employee' && !isOwner(claim, req.user._id)) {
      return res.status(403).json({ success: false, error: 'Not authorized to delete this claim' });
    }

    if (!['draft', 'submitted'].includes(claim.status)) {
      return res.status(400).json({ success: false, error: 'Only pending claims can be deleted' });
    }

    claim.isDeleted = true;
    await claim.save();

    res.json({ success: true, message: 'Claim deleted' });
  } catch (error) {
    next(error);
  }
};

