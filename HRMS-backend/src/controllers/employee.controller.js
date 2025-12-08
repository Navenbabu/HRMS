import Employee from '../models/Employee.js';

// Get all employees
export const getEmployees = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, department, status, role } = req.query;

    const query = { isDeleted: false };

    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (department) query.department = department;
    if (status) query.status = status;

    let employees = await Employee.find(query)
      .populate('department', 'name code')
      .populate('designation', 'title level')
      .populate('grade', 'name level')
      .populate('reportingTo', 'firstName lastName employeeId')
      .populate('user', 'role')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    if (role) {
      employees = employees.filter((emp) => emp.user && emp.user.role === role);
    }

    const count = await Employee.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        employees,
        pagination: {
          total: role ? employees.length : count,
          page: parseInt(page),
          pages: Math.ceil(count / limit),
          limit: parseInt(limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get employee by ID
export const getEmployeeById = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate('department')
      .populate('designation')
      .populate('grade')
      .populate('reportingTo', 'firstName lastName employeeId');

    if (!employee || employee.isDeleted) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    res.status(200).json({
      success: true,
      data: employee
    });
  } catch (error) {
    next(error);
  }
};

// Create employee
export const createEmployee = async (req, res, next) => {
  try {
    // Auto-generate employeeId
    const count = await Employee.countDocuments();
    const employeeId = `EMP${(count + 1).toString().padStart(4, '0')}`;

    const employeeData = {
      ...req.body,
      employeeId
    };

    // Create employee
    const employee = await Employee.create(employeeData);

    // Auto-create User account for employee
    try {
      const User = (await import('../models/User.js')).default;

      const user = await User.create({
        username: employee.email.split('@')[0],
        email: employee.email,
        password: 'Employee@123',  // Will be hashed by pre-save hook
        role: 'employee',
        employee: employee._id,
        mustChangePassword: true,
        permissions: [
          'attendance.view_own',
          'leave.apply',
          'leave.view_own',
          'payroll.view_own',
          'profile.view_own',
          'profile.update_own',
          'claims.submit'
        ]
      });

      // Link user to employee
      employee.user = user._id;
      await employee.save();

      console.log(`✅ User account created for ${employee.email}`);
    } catch (userError) {
      console.error('❌ Failed to create user account:', userError);
      // Don't fail the employee creation if user creation fails
    }

    res.status(201).json({
      success: true,
      data: employee,
      message: 'Employee created successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Update employee
export const updateEmployee = async (req, res, next) => {
  try {
    // Normalize payload similar to createEmployee transform
    const payload = { ...req.body };
    if (payload.gender) payload.gender = payload.gender.toString().toLowerCase();
    if (payload.employmentType) payload.employmentType = payload.employmentType.toString().toLowerCase();

    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { $set: payload },
      { new: true, runValidators: true }
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    res.status(200).json({
      success: true,
      data: employee,
      message: 'Employee updated successfully'
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      // Surface which field failed validation
      const messages = Object.values(error.errors || {}).map((e) => e.message);
      return res.status(400).json({
        success: false,
        error: messages.join('; ')
      });
    }
    next(error);
  }
};

// Delete employee (soft delete)
export const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true, status: 'inactive' },
      { new: true }
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        error: 'Employee not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Employee deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Get my profile (current employee)
export const getMyProfile = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id })
      .populate('department', 'name code')
      .populate('designation', 'title')
      .populate('grade', 'name level minSalary maxSalary')
      .populate('reportingTo', 'firstName lastName employeeId');

    if (!employee || employee.isDeleted) {
      return res.status(404).json({
        success: false,
        error: 'Employee profile not found'
      });
    }

    res.status(200).json({
      success: true,
      data: employee
    });
  } catch (error) {
    next(error);
  }
};

// Update my profile (current employee)
export const updateMyProfile = async (req, res, next) => {
  try {
    const employee = await Employee.findOne({ user: req.user._id });

    if (!employee || employee.isDeleted) {
      return res.status(404).json({
        success: false,
        error: 'Employee profile not found'
      });
    }

    // Allow only certain fields to be updated by employee
    const allowedFields = [
      'personalEmail', 'phone', 'address',
      'emergencyContact', 'bankDetails', 'maritalStatus', 'bloodGroup'
    ];

    const updates = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const updated = await Employee.findByIdAndUpdate(
      employee._id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate('department', 'name code')
      .populate('designation', 'title')
      .populate('grade', 'name level')
      .populate('reportingTo', 'firstName lastName employeeId');

    res.status(200).json({
      success: true,
      data: updated,
      message: 'Profile updated successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Upload profile photo
export const uploadProfilePhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    const employee = await Employee.findOne({ user: req.user._id });

    if (!employee || employee.isDeleted) {
      return res.status(404).json({
        success: false,
        error: 'Employee profile not found'
      });
    }

    // Update profile image
    employee.profileImage = `/uploads/${req.file.filename}`;
    await employee.save();

    res.status(200).json({
      success: true,
      data: {
        profileImage: employee.profileImage
      },
      message: 'Profile photo uploaded successfully'
    });
  } catch (error) {
    next(error);
  }
};