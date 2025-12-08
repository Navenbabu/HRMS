import User from '../models/User.js';
import { generateToken, generateRefreshToken } from '../config/jwt.js';

// Login
export const login = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const loginIdentifier = email || username;

    if (!loginIdentifier || !password) {
      return res.status(400).json({
        success: false,
        error: 'Please provide email/username and password'
      });
    }

    // Find user by email OR username
    const user = await User.findOne({
      $or: [{ email: loginIdentifier }, { username: loginIdentifier }]
    }).populate('employee');

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    const token = generateToken(user._id);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save();

    res.status(200).json({
      success: true,
      data: {
        token,
        refreshToken,
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
          employee: user.employee,
          mustChangePassword: user.mustChangePassword,
          permissions: user.permissions || []
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Logout
export const logout = async (req, res, next) => {
  try {
    req.user.refreshToken = null;
    await req.user.save();

    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Change password
export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: 'Please provide current and new password'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'New password must be at least 6 characters'
      });
    }

    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Current password is incorrect'
      });
    }

    user.password = newPassword;
    user.mustChangePassword = false;
    user.lastPasswordChange = new Date();
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Temporary endpoint to reset admin user
export const resetAdmin = async (req, res, next) => {
  try {
    // Delete existing admin user if exists
    await User.deleteMany({ username: 'admin' });

    // Create new admin user
    const adminUser = await User.create({
      username: 'admin',
      email: 'admin@hrms.com',
      password: 'admin123',
      role: 'admin',
      isActive: true
    });

    res.status(200).json({
      success: true,
      message: 'Admin user reset successfully',
      data: {
        username: adminUser.username,
        email: adminUser.email
      }
    });
  } catch (error) {
    next(error);
  }
};

// Temporary debug endpoint
export const debugUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('username email role isActive');
    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    next(error);
  }
};
