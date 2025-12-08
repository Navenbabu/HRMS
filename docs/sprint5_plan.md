# Sprint 5: Payroll Management

## Goal
Implement a robust Payroll system to manage employee salaries, calculate deductions based on attendance/leaves, and generate monthly payslips.

## Features
1.  **Salary Structure Management**:
    -   Define salary components (Basic, HRA, DA, Special Allowance).
    -   Assign specific salary structures to employees.
2.  **Payroll Processing (The Core Logic)**:
    -   **One-Click Payroll Run**: Select Month/Year -> System calculates salary for all active employees.
    -   **Logic**:
        -   Start with `Base Salary`.
        -   Fetch `Attendance` (Present Days).
        -   Fetch `Leaves` (Deduct `Unpaid` leaves only).
        -   Calculate `Payable Days`.
        -   `Net Salary` = (Gross / Days in Month) * Payable Days.
3.  **Payslip Generation**:
    -   Digital Payslip view for Employees (`My Payslips`).
    -   Detailed breakdown: Earnings vs Deductions.
4.  **Admin Review**:
    -   Verify calculated payroll before "Finalizing".

## Architecture

### Backend
-   **Models**:
    -   `SalaryStructure`: Linked to Employee (stores Base, HRA, etc.).
    -   `Payroll`: Stores the generated monthly record (Month, Year, PayableDays, NetSalary, Status: Draft/Paid).
-   **Controllers**: `payroll.controller.js`.
-   **Routes**: `/api/payroll`.

### Frontend
-   **Pages**:
    -   `PayrollAdminPage`: For HR to run payroll and view list.
    -   `MyPayslipsPage`: For employees to view their history.
    -   `PayslipView`: Detailed printable component.

## Deferrals (from Sprint 4)
-   **Document Upload** (for Leaves) has been moved to **Sprint 6 (Profile & Documents)** to consolidate file handling logic.

## Timeline
-   **Step 1**: Models & Salary Assignment API.
-   **Step 2**: Payroll Calculation Logic (Integrating Attendance/Leave services).
-   **Step 3**: Frontend Admin View (Run Payroll).
-   **Step 4**: Employee View (Payslips).
