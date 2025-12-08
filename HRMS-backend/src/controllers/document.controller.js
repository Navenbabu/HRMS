import Document from '../models/Document.js';

export const getDocuments = async (req, res, next) => {
  try {
    const { employeeId, type } = req.query;
    const query = { isDeleted: false };
    
    // If employee role, only show their own documents
    if (req.user.role === 'employee') {
      const User = (await import('../models/User.js')).default;
      const user = await User.findById(req.user._id).populate('employee');
      if (user.employee) {
        query.employee = user.employee._id;
      } else {
        return res.status(404).json({ success: false, error: 'Employee profile not found' });
      }
    } else if (employeeId) {
      // Admin/HR can filter by employeeId
      query.employee = employeeId;
    }
    
    if (type) query.type = type;

    const documents = await Document.find(query)
      .populate('employee', 'firstName lastName employeeId')
      .populate('uploadedBy', 'username email')
      .populate('verifiedBy', 'username email')
      .sort({ uploadedDate: -1 });

    res.status(200).json({
      success: true,
      data: { documents }
    });
  } catch (error) {
    next(error);
  }
};

export const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    // Get employee ID from user
    const User = (await import('../models/User.js')).default;
    const user = await User.findById(req.user._id).populate('employee');
    
    if (!user.employee) {
      return res.status(400).json({ success: false, error: 'Employee profile not found' });
    }

    const document = await Document.create({
      ...req.body,
      employee: user.employee._id,
      fileName: req.file.filename,
      fileUrl: `/uploads/${req.file.filename}`,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      uploadedBy: req.user._id
    });

    res.status(201).json({
      success: true,
      data: document,
      message: 'Document uploaded successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const deleteDocument = async (req, res, next) => {
  try {
    const document = await Document.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true }
    );
    
    if (!document) {
      return res.status(404).json({ success: false, error: 'Document not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

export const verifyDocument = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isVerified, remarks } = req.body;

    // Only admin/HR can verify
    if (!['admin', 'hr_admin'].includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'Only admins can verify documents'
      });
    }

    const document = await Document.findByIdAndUpdate(
      id,
      {
        isVerified,
        verifiedBy: req.user._id,
        verifiedDate: new Date(),
        remarks: remarks || undefined
      },
      { new: true }
    )
      .populate('employee', 'firstName lastName employeeId')
      .populate('uploadedBy', 'username email');

    if (!document) {
      return res.status(404).json({ success: false, error: 'Document not found' });
    }

    res.status(200).json({
      success: true,
      data: document,
      message: `Document ${isVerified ? 'verified' : 'rejected'} successfully`
    });
  } catch (error) {
    next(error);
  }
};
