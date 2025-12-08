// CSV Template Generator for Employee Bulk Upload
import { createObjectCsvStringifier } from 'csv-writer';

const csvHeaders = [
    { id: 'firstName', title: 'First Name' },
    { id: 'lastName', title: 'Last Name' },
    { id: 'dateOfBirth', title: 'Date of Birth (YYYY-MM-DD)' },
    { id: 'gender', title: 'Gender (male/female/other)' },
    { id: 'contactNumber', title: 'Contact Number' },
    { id: 'email', title: 'Email' },
    { id: 'permanentAddress', title: 'Permanent Address' },
    { id: 'departmentName', title: 'Department Name' },
    { id: 'designationTitle', title: 'Designation Title' },
    { id: 'gradeName', title: 'Grade Name (e.g., Level 7)' },
    { id: 'group', title: 'Group (A/B/C)' },
    { id: 'category', title: 'Category (Technical/Administrative/Support)' },
    { id: 'postingLocation', title: 'Posting Location' },
    { id: 'reportingToEmail', title: 'Reporting To Email (optional)' },
    { id: 'dateOfJoining', title: 'Date of Joining (YYYY-MM-DD)' },
    { id: 'employmentType', title: 'Employment Type (permanent/contract/temporary)' },
    { id: 'panNumber', title: 'PAN Number (optional)' },
    { id: 'aadhaarNumber', title: 'Aadhaar Number (optional)' },
    { id: 'pensionNumber', title: 'Pension Number (optional)' },
    { id: 'gpfNumber', title: 'GPF/NPS Number (optional)' }
];

// Sample data for the template
const sampleData = [
    {
        firstName: 'Rajesh',
        lastName: 'Kumar',
        dateOfBirth: '1985-06-15',
        gender: 'male',
        contactNumber: '9876543210',
        email: 'rajesh.kumar@gov.in',
        permanentAddress: '123 Main St, New Delhi, Delhi - 110001',
        departmentName: 'Finance & Accounts',
        designationTitle: 'Senior Clerk',
        gradeName: 'Level 4',
        group: 'C',
        category: 'Administrative',
        postingLocation: 'Delhi HQ',
        reportingToEmail: 'manager@gov.in',
        dateOfJoining: '2010-04-01',
        employmentType: 'permanent',
        panNumber: 'ABCDE1234F',
        aadhaarNumber: '1234 5678 9012',
        pensionNumber: 'PEN123456',
        gpfNumber: 'GPF789012'
    }
];

export const generateCSVTemplate = () => {
    const csvStringifier = createObjectCsvStringifier({
        header: csvHeaders
    });

    const headerString = csvStringifier.getHeaderString();
    const recordsString = csvStringifier.stringifyRecords(sampleData);

    return headerString + recordsString;
};

export { csvHeaders };
