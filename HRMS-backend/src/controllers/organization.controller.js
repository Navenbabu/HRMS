import Grade from '../models/Grade.js';
import Department from '../models/Department.js';
import Designation from '../models/Designation.js';

// --- Grades ---
export const getGrades = async (req, res, next) => {
  try {
    const grades = await Grade.find({ isActive: true });
    res.status(200).json({ success: true, data: grades });
  } catch (error) {
    next(error);
  }
};

export const createGrade = async (req, res, next) => {
  try {
    const grade = await Grade.create(req.body);
    res.status(201).json({ success: true, data: grade });
  } catch (error) {
    next(error);
  }
};

export const updateGrade = async (req, res, next) => {
  try {
    const grade = await Grade.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    res.status(200).json({ success: true, data: grade });
  } catch (error) {
    next(error);
  }
};

// --- Departments (Placeholder for completeness if needed) ---
// --- Departments ---
export const getDepartments = async (req, res, next) => {
  try {
    const depts = await Department.find();
    res.status(200).json({ success: true, data: depts });
  } catch (error) {
    next(error);
  }
};

// --- Designations ---
// --- Designations ---
export const getDesignations = async (req, res, next) => {
  try {
    const query = req.query.department ? { department: req.query.department } : {};
    const designations = await Designation.find(query)
      .populate('department', 'name')
      .populate('grade'); // Populate grade details
    res.status(200).json({ success: true, data: designations });
  } catch (error) {
    next(error);
  }
};

export const createDesignation = async (req, res, next) => {
  try {
    const designation = await Designation.create(req.body);
    res.status(201).json({ success: true, data: designation });
  } catch (error) {
    next(error);
  }
};

export const createDepartment = async (req, res, next) => {
  try {
    const department = await Department.create(req.body);
    res.status(201).json({ success: true, data: department });
  } catch (error) {
    next(error);
  }
};
