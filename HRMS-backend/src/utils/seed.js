import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import User from '../models/User.js';
import Department from '../models/Department.js';
import Designation from '../models/Designation.js';
import Grade from '../models/Grade.js';
import Employee from '../models/Employee.js';
import ClaimCategory from '../models/ClaimCategory.js';

dotenv.config();

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Department.deleteMany({});
    await Designation.deleteMany({});
    await Grade.deleteMany({});
    await Employee.deleteMany({});
    await ClaimCategory.deleteMany({});
    console.log('Cleared existing data');

    // Create Admin User
    // User model pre-save hook handles hashing, so we pass plain text
    const adminUser = await User.create({
      username: 'admin',
      email: 'admin@hrms.com',
      password: 'admin123',
      role: 'admin',
      permissions: ['all']
    });
    console.log('Admin user created');

    // --- 1. Departments ---
    const departmentsList = [
      // Administrative
      { name: 'General Administration', code: 'GAD', type: 'Administrative' },
      { name: 'Establishment', code: 'EST', type: 'Administrative' },
      { name: 'Personnel/HR', code: 'HR', type: 'Administrative' },
      { name: 'Finance & Accounts', code: 'FIN', type: 'Administrative' },
      { name: 'Legal/Compliance', code: 'LEG', type: 'Administrative' },
      { name: 'Secretariat', code: 'SEC', type: 'Administrative' },

      // Technical / Operational
      { name: 'IT & Systems', code: 'IT', type: 'Technical' },
      { name: 'Engineering', code: 'ENG', type: 'Technical' },
      { name: 'Public Works', code: 'PWD', type: 'Technical' },
      { name: 'Electrical', code: 'ELEC', type: 'Technical' },
      { name: 'Mechanical', code: 'MECH', type: 'Technical' },
      { name: 'Civil', code: 'CIVIL', type: 'Technical' },
      { name: 'Water Resources', code: 'WR', type: 'Technical' },
      { name: 'Transport', code: 'TRANS', type: 'Technical' },
      { name: 'Health Services', code: 'HLTH', type: 'Technical' },
      { name: 'Education', code: 'EDU', type: 'Technical' },
      { name: 'Agriculture', code: 'AGRI', type: 'Technical' },
      { name: 'Revenue', code: 'REV', type: 'Technical' },
      { name: 'Social Welfare', code: 'SW', type: 'Technical' },
      { name: 'Rural Development', code: 'RD', type: 'Technical' },

      // Support
      { name: 'Procurement', code: 'PROC', type: 'Support' },
      { name: 'Stores & Inventory', code: 'STORE', type: 'Support' },
      { name: 'Security', code: 'SCTY', type: 'Support' },
      { name: 'Training & Development', code: 'TRG', type: 'Support' },
      { name: 'Planning & Project Management', code: 'PPM', type: 'Support' },
      { name: 'Audit & Inspection', code: 'AUDIT', type: 'Support' },
      { name: 'Protocol', code: 'PROT', type: 'Support' },

      // Optional
      { name: 'Disaster Management', code: 'DM', type: 'Optional' },
      { name: 'Urban Development', code: 'UD', type: 'Optional' },
      { name: 'Environment', code: 'ENV', type: 'Optional' },
      { name: 'Tourism', code: 'TOUR', type: 'Optional' },
      { name: 'Public Relations', code: 'PR', type: 'Optional' }
    ];

    const createdDepartments = await Department.insertMany(departmentsList);
    console.log(`Created ${createdDepartments.length} departments`);

    // --- 2. Grades (7th CPC Pay Levels) ---
    const gradesList = [
      // Group A
      { name: 'Level 17', level: 17, minSalary: 225000, maxSalary: 225000, group: 'A', description: 'Secretary' },
      { name: 'Level 16', level: 16, minSalary: 205400, maxSalary: 224400, group: 'A', description: 'Additional Secretary' },
      { name: 'Level 15', level: 15, minSalary: 182200, maxSalary: 224100, group: 'A', description: 'Senior Director, IG Level' },
      { name: 'Level 14', level: 14, minSalary: 144200, maxSalary: 218200, group: 'A', description: 'Director' },
      { name: 'Level 13A', level: 13, minSalary: 131100, maxSalary: 216600, group: 'A', description: 'Additional Director' },
      { name: 'Level 13', level: 13, minSalary: 123100, maxSalary: 215900, group: 'A', description: 'Joint Director, Superintendent Engineer' },
      { name: 'Level 12', level: 12, minSalary: 78800, maxSalary: 209200, group: 'A', description: 'Senior Engineer, Deputy Director' },
      { name: 'Level 11', level: 11, minSalary: 67700, maxSalary: 208700, group: 'A', description: 'Executive Engineer, Deputy Collector' },
      { name: 'Level 10', level: 10, minSalary: 56100, maxSalary: 177500, group: 'A', description: 'Assistant Engineer, Section Officer (Tech)' },

      // Group B
      { name: 'Level 9', level: 9, minSalary: 53100, maxSalary: 167800, group: 'B', description: 'Assistant Accounts Officer' },
      { name: 'Level 8', level: 8, minSalary: 47600, maxSalary: 151100, group: 'B', description: 'Assistant Section Officer' },
      { name: 'Level 7', level: 7, minSalary: 44900, maxSalary: 142400, group: 'B', description: 'Section Officer, Inspectors' },
      { name: 'Level 6', level: 6, minSalary: 35400, maxSalary: 112400, group: 'B', description: 'Senior Assistant, Office Superintendent' },

      // Group C
      { name: 'Level 5', level: 5, minSalary: 29200, maxSalary: 92300, group: 'C', description: 'Record assistants, technicians' },
      { name: 'Level 4', level: 4, minSalary: 25500, maxSalary: 81100, group: 'C', description: 'Senior clerks' },
      { name: 'Level 3', level: 3, minSalary: 21700, maxSalary: 69100, group: 'C', description: 'Junior assistants' },
      { name: 'Level 2', level: 2, minSalary: 19900, maxSalary: 63200, group: 'C', description: 'Clerks, assistants' },
      { name: 'Level 1', level: 1, minSalary: 18000, maxSalary: 56900, group: 'C', description: 'Basic staff, helpers' }
    ];

    const createdGrades = await Grade.insertMany(gradesList);
    console.log(`Created ${createdGrades.length} grades`);

    // --- 3. Designations ---
    // Helper to find department ID
    const getDeptId = (code) => {
      const dept = createdDepartments.find(d => d.code === code);
      return dept ? dept._id : createdDepartments[0]._id; // Fallback to first dept
    };

    const designationsList = [
      // Group A Positions
      { title: 'Secretary', level: 'Level 17', department: getDeptId('SEC') },
      { title: 'Additional Secretary', level: 'Level 16', department: getDeptId('SEC') },
      { title: 'Director', level: 'Level 14', department: getDeptId('GAD') },
      { title: 'Joint Director', level: 'Level 13', department: getDeptId('GAD') },
      { title: 'Deputy Director', level: 'Level 12', department: getDeptId('GAD') },
      { title: 'Executive Engineer', level: 'Level 11', department: getDeptId('ENG') },
      { title: 'Assistant Engineer', level: 'Level 10', department: getDeptId('ENG') },
      { title: 'Assistant Commissioner', level: 'Level 10', department: getDeptId('REV') },

      // Group B Positions
      { title: 'Assistant Accounts Officer', level: 'Level 9', department: getDeptId('FIN') },
      { title: 'Assistant Section Officer', level: 'Level 8', department: getDeptId('GAD') },
      { title: 'Section Officer', level: 'Level 7', department: getDeptId('GAD') },
      { title: 'Inspector', level: 'Level 7', department: getDeptId('REV') },
      { title: 'Office Superintendent', level: 'Level 6', department: getDeptId('GAD') },
      { title: 'Senior Assistant', level: 'Level 6', department: getDeptId('GAD') },

      // Group C Positions
      { title: 'Senior Clerk', level: 'Level 4', department: getDeptId('GAD') },
      { title: 'Junior Assistant', level: 'Level 3', department: getDeptId('GAD') },
      { title: 'Clerk', level: 'Level 2', department: getDeptId('GAD') },
      { title: 'Technician', level: 'Level 5', department: getDeptId('IT') },
      { title: 'Record Assistant', level: 'Level 5', department: getDeptId('STORE') },
      { title: 'Helper', level: 'Level 1', department: getDeptId('GAD') }
    ];

    const createdDesignations = await Designation.insertMany(designationsList);
    console.log(`Created ${createdDesignations.length} designations`);

    // --- 4. Claim Categories ---
    const claimCategories = [
      { name: 'Travel', code: 'TRAVEL', description: 'Travel, transport, lodging', maxAmount: 50000 },
      { name: 'Food', code: 'FOOD', description: 'Meals during travel/official duties', maxAmount: 5000 },
      { name: 'Medical', code: 'MEDICAL', description: 'Medical reimbursements', maxAmount: 20000 },
      { name: 'Accommodation', code: 'ACCOM', description: 'Stay during official travel', maxAmount: 40000 },
      { name: 'Office Purchases', code: 'OFFICE_PURCHASES', description: 'Office supplies and purchases', maxAmount: 15000 },
      { name: 'Training & Events', code: 'TRAINING_EVENTS', description: 'Workshops, training, and events', maxAmount: 30000 },
      { name: 'Other', code: 'OTHER', description: 'Miscellaneous expenses', maxAmount: 10000 }
    ];
    await ClaimCategory.insertMany(claimCategories);
    console.log(`Seeded ${claimCategories.length} claim categories`);

    console.log('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
