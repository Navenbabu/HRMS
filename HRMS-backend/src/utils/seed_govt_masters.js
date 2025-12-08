import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Department from '../models/Department.js';
import Grade from '../models/Grade.js';
import Designation from '../models/Designation.js';

dotenv.config();

const DRY_RUN = process.env.DRY_RUN === 'true';

// --- 1. Pay Levels (Structural Master) ---
// Code is stable identifier.
const PAY_MATIX = [
    { code: "L1", name: "Level 1", group: "C", level: 1, minSalary: 18000, maxSalary: 56900 },
    { code: "L2", name: "Level 2", group: "C", level: 2, minSalary: 19900, maxSalary: 63200 },
    { code: "L3", name: "Level 3", group: "C", level: 3, minSalary: 21700, maxSalary: 69100 },
    { code: "L4", name: "Level 4", group: "C", level: 4, minSalary: 25500, maxSalary: 81100 },
    { code: "L5", name: "Level 5", group: "C", level: 5, minSalary: 29200, maxSalary: 92300 },
    { code: "L6", name: "Level 6", group: "B", level: 6, minSalary: 35400, maxSalary: 112400 },
    { code: "L7", name: "Level 7", group: "B", level: 7, minSalary: 44900, maxSalary: 142400 },
    { code: "L8", name: "Level 8", group: "B", level: 8, minSalary: 47600, maxSalary: 151100 },
    { code: "L9", name: "Level 9", group: "B", level: 9, minSalary: 53100, maxSalary: 167800 },
    { code: "L10", name: "Level 10", group: "A", level: 10, minSalary: 56100, maxSalary: 177500 },
    { code: "L11", name: "Level 11", group: "A", level: 11, minSalary: 67700, maxSalary: 208700 },
    { code: "L12", name: "Level 12", group: "A", level: 12, minSalary: 78800, maxSalary: 209200 },
    { code: "L13", name: "Level 13", group: "A", level: 13, minSalary: 123100, maxSalary: 215900 },
    { code: "L14", name: "Level 14", group: "A", level: 14, minSalary: 144200, maxSalary: 218200 },
];

// --- 2. Designation Templates ---
const TEMPLATES = {
    ADMIN_CORE: [
        { code: "HOD", title: "Head of Department", levelCode: "L13", category: "Administrative" },
        { code: "US", title: "Under Secretary", levelCode: "L11", category: "Administrative" },
        { code: "SO", title: "Section Officer", levelCode: "L8", category: "Administrative" },
        { code: "SA", title: "Senior Assistant", levelCode: "L6", category: "Administrative" },
        { code: "JA", title: "Junior Assistant", levelCode: "L4", category: "Administrative" },
        // Support Staff
        { code: "SUP", title: "Supervisor", levelCode: "L6", category: "Support" },
        { code: "DRV", title: "Driver", levelCode: "L2", category: "Support" },
        { code: "MTS", title: "Multi Tasking Staff", levelCode: "L1", category: "Support" }
    ],
    ADMIN_CORE_WITH_ACCOUNTS_OFFICER: [
        { code: "HOD", title: "Head of Department", levelCode: "L13", category: "Administrative" },
        { code: "US", title: "Under Secretary", levelCode: "L11", category: "Administrative" },
        { code: "AO", title: "Accounts Officer", levelCode: "L9", category: "Administrative" },
        { code: "SO", title: "Section Officer", levelCode: "L8", category: "Administrative" },
        { code: "SA", title: "Senior Assistant", levelCode: "L6", category: "Administrative" },
        { code: "JA", title: "Junior Assistant", levelCode: "L4", category: "Administrative" },
        // Support Staff
        { code: "SUP", title: "Supervisor", levelCode: "L6", category: "Support" },
        { code: "DRV", title: "Driver", levelCode: "L2", category: "Support" },
        { code: "MTS", title: "Multi Tasking Staff", levelCode: "L1", category: "Support" }
    ],
    TECH_CORE: [
        { code: "CE", title: "Chief Engineer", levelCode: "L14", category: "Technical" },
        { code: "SE", title: "Superintending Engineer", levelCode: "L13", category: "Technical" },
        { code: "EE", title: "Executive Engineer", levelCode: "L11", category: "Technical" },
        { code: "AE", title: "Assistant Engineer", levelCode: "L10", category: "Technical" },
        { code: "JE", title: "Junior Engineer", levelCode: "L6", category: "Technical" },
        // Support Staff
        { code: "SUP", title: "Supervisor", levelCode: "L6", category: "Support" },
        { code: "DRV", title: "Driver", levelCode: "L2", category: "Support" },
        { code: "MTS", title: "Multi Tasking Staff", levelCode: "L1", category: "Support" }
    ]
};

// --- 3. Departments (Mapped to Templates) ---
const DEPARTMENTS = [
    // Administrative (14 departments)
    { code: "GAD", name: "General Administration", type: "Administrative", template: "ADMIN_CORE" },
    { code: "EST", name: "Establishment", type: "Administrative", template: "ADMIN_CORE" },
    { code: "PER", name: "Personnel / HR", type: "Administrative", template: "ADMIN_CORE" },
    { code: "FIN", name: "Finance & Accounts", type: "Administrative", template: "ADMIN_CORE_WITH_ACCOUNTS_OFFICER" },
    { code: "LEG", name: "Legal / Compliance", type: "Administrative", template: "ADMIN_CORE" },
    { code: "SEC", name: "Secretariat", type: "Administrative", template: "ADMIN_CORE" },
    { code: "REV", name: "Revenue", type: "Administrative", template: "ADMIN_CORE" },
    { code: "PRO", name: "Procurement", type: "Administrative", template: "ADMIN_CORE" },
    { code: "TRG", name: "Training & Development", type: "Administrative", template: "ADMIN_CORE" },
    { code: "PPM", name: "Planning & Project Management", type: "Administrative", template: "ADMIN_CORE" },
    { code: "AUD", name: "Audit & Inspection", type: "Administrative", template: "ADMIN_CORE" },
    { code: "PRT", name: "Protocol", type: "Administrative", template: "ADMIN_CORE" },
    { code: "DMA", name: "Disaster Management", type: "Administrative", template: "ADMIN_CORE" },
    { code: "URB", name: "Urban Development", type: "Administrative", template: "ADMIN_CORE" },
    
    // Technical (9 departments)
    { code: "ITS", name: "IT & Systems", type: "Technical", template: "TECH_CORE" },
    { code: "ENG", name: "Engineering", type: "Technical", template: "TECH_CORE" },
    { code: "PWD", name: "Public Works", type: "Technical", template: "TECH_CORE" },
    { code: "ELE", name: "Electrical", type: "Technical", template: "TECH_CORE" },
    { code: "MEC", name: "Mechanical", type: "Technical", template: "TECH_CORE" },
    { code: "CIV", name: "Civil", type: "Technical", template: "TECH_CORE" },
    { code: "WRD", name: "Water Resources", type: "Technical", template: "TECH_CORE" },
    { code: "TRN", name: "Transport", type: "Technical", template: "TECH_CORE" },
    { code: "ENV", name: "Environment", type: "Technical", template: "TECH_CORE" },
    
    // Support Services (7 departments - use ADMIN_CORE template)
    { code: "HEA", name: "Health Services", type: "Support", template: "ADMIN_CORE" },
    { code: "EDU", name: "Education", type: "Support", template: "ADMIN_CORE" },
    { code: "AGR", name: "Agriculture", type: "Support", template: "ADMIN_CORE" },
    { code: "SOC", name: "Social Welfare", type: "Support", template: "ADMIN_CORE" },
    { code: "RUR", name: "Rural Development", type: "Support", template: "ADMIN_CORE" },
    { code: "STR", name: "Stores & Inventory", type: "Support", template: "ADMIN_CORE" },
    { code: "SCR", name: "Security", type: "Support", template: "ADMIN_CORE" },
    { code: "TOU", name: "Tourism", type: "Support", template: "ADMIN_CORE" },
    { code: "PUB", name: "Public Relations", type: "Support", template: "ADMIN_CORE" }
];

const seedGovtMasters = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log(`Connected to MongoDB. Dry Run: ${DRY_RUN}`);

        // 1. Sync Pay Levels
        // Logic: Create if missing. Do NOT update salaries if exists (Safety).
        const gradeMap = {}; // code -> _id

        for (const level of PAY_MATIX) {
            if (DRY_RUN) {
                console.log(`[DRY] Check/Upsert Grade: ${level.code} (${level.name})`);
                continue;
            }

            // Check if grade exists by code first
            let doc = await Grade.findOne({ code: level.code });
            
            if (!doc) {
                // Check if grade exists by name (might have different code)
                doc = await Grade.findOne({ name: level.name });
                
                if (doc) {
                    // Update existing grade's code if it doesn't match
                    if (doc.code !== level.code) {
                        console.log(`⚠️  Grade "${level.name}" exists with code "${doc.code}", updating to "${level.code}"`);
                        doc.code = level.code;
                        await doc.save();
                    }
                } else {
                    // Create new grade
                    doc = await Grade.create({ ...level, isActive: true });
                }
            } else {
                // Grade exists, ensure name matches (update if different)
                if (doc.name !== level.name) {
                    console.log(`⚠️  Grade code "${level.code}" exists with name "${doc.name}", updating to "${level.name}"`);
                    doc.name = level.name;
                    await doc.save();
                }
            }
            
            gradeMap[level.code] = doc._id;
        }
        console.log('✅ Pay Levels Synced (Safe Mode)');

        // 2. Sync Departments
        const deptMap = {}; // code -> _id
        for (const dept of DEPARTMENTS) {
            if (DRY_RUN) {
                console.log(`[DRY] Upsert Dept: ${dept.code}`);
                continue;
            }
            const doc = await Department.findOneAndUpdate(
                { code: dept.code },
                { 
                    name: dept.name, 
                    code: dept.code, 
                    type: dept.type,
                    designationTemplate: dept.template,
                    isActive: true 
                },
                { upsert: true, new: true }
            );
            deptMap[dept.code] = doc._id;
        }
        console.log('✅ Departments Synced');

        // 3. Sync Designations (The Template Expansion)
        // Only run if not dry run (or we need mock IDs)
        if (!DRY_RUN) {
            for (const dept of DEPARTMENTS) {
                const templateName = dept.template;
                const templateRoles = TEMPLATES[templateName];
                const deptId = deptMap[dept.code];

                if (!templateRoles) {
                    console.warn(`No template found for ${dept.code}`);
                    continue;
                }

                for (const role of templateRoles) {
                    const designationCode = `${dept.code}_${role.code}`; // Stable ID: GAD_SO
                    const gradeId = gradeMap[role.levelCode];

                    if (!gradeId) {
                        console.warn(`Missing Grade ID for ${role.levelCode}`);
                        continue;
                    }

                    // Get group from Pay Matrix (simple lookup)
                    const levelDef = PAY_MATIX.find(l => l.code === role.levelCode);

                    // Check if designation exists by code (unique identifier)
                    let designation = await Designation.findOne({ code: designationCode });
                    
                    if (!designation) {
                        // Check if designation exists with same title and department (might have old code or duplicate)
                        const existingByTitle = await Designation.findOne({ 
                            title: role.title, 
                            department: deptId 
                        });
                        
                        if (existingByTitle) {
                            // If code matches, use it; otherwise update code
                            if (existingByTitle.code === designationCode) {
                                designation = existingByTitle;
                            } else {
                                // Delete old designation and create new one with correct code
                                await Designation.deleteOne({ _id: existingByTitle._id });
                                designation = null; // Will create new below
                            }
                        }
                        
                        if (!designation) {
                            // Create new designation
                            try {
                                designation = await Designation.create({
                                    code: designationCode,
                                    title: role.title,
                                    department: deptId,
                                    grade: gradeId,
                                    group: levelDef?.group || 'C',
                                    category: role.category,
                                    isActive: true
                                });
                            } catch (createError) {
                                // If duplicate title error, try to find and update
                                if (createError.code === 11000 && createError.keyPattern?.title) {
                                    const existing = await Designation.findOne({ 
                                        title: role.title,
                                        department: deptId 
                                    });
                                    if (existing) {
                                        // Update existing to have correct code
                                        existing.code = designationCode;
                                        existing.grade = gradeId;
                                        existing.group = levelDef?.group || 'C';
                                        existing.category = role.category;
                                        existing.isActive = true;
                                        await existing.save();
                                        designation = existing;
                                    } else {
                                        throw createError;
                                    }
                                } else {
                                    throw createError;
                                }
                            }
                        }
                    } else {
                        // Update existing designation
                        designation.title = role.title;
                        designation.department = deptId;
                        designation.grade = gradeId;
                        designation.group = levelDef?.group || 'C';
                        designation.category = role.category;
                        designation.isActive = true;
                        await designation.save();
                    }
                }
            }
            console.log('✅ Designations Synced (Template Based)');
        } else {
            console.log('[DRY] Skipping Designation Writes');
        }

        console.log('--- Seed Completed ---');
        process.exit(0);

    } catch (error) {
        console.error('❌ Seeding Failed:', error);
        process.exit(1);
    }
};

seedGovtMasters();
