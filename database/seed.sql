-- Sample data for the Employee Management System.
-- Apply the EF Core migrations before running this script.
-- Idempotent: departments are matched by name and employees by email.

SET NOCOUNT ON;
SET XACT_ABORT ON;

IF OBJECT_ID(N'dbo.Departments', N'U') IS NULL OR OBJECT_ID(N'dbo.Employees', N'U') IS NULL
BEGIN
    THROW 50001, 'Database tables are missing. Apply the EF Core migrations first.', 1;
END;

BEGIN TRANSACTION;

DECLARE @SeedDepartments TABLE
(
    DepartmentNumber int NOT NULL PRIMARY KEY,
    Name nvarchar(120) NOT NULL,
    Description nvarchar(500) NOT NULL
);

INSERT INTO @SeedDepartments (DepartmentNumber, Name, Description)
VALUES
    (1, N'Engineering', N'Product and platform engineering'),
    (2, N'Human Resources', N'People operations and employee support'),
    (3, N'Finance', N'Accounting, planning, and financial operations'),
    (4, N'Sales', N'Customer relationships and revenue growth'),
    (5, N'Marketing', N'Brand, communications, and demand generation'),
    (6, N'Operations', N'Business operations and process improvement'),
    (7, N'Customer Support', N'Customer service and technical assistance'),
    (8, N'Information Technology', N'Internal systems, infrastructure, and security'),
    (9, N'Legal', N'Legal services, contracts, and compliance'),
    (10, N'Product', N'Product strategy, research, and delivery');

INSERT INTO dbo.Departments (Id, Name, Description, CreatedAt, UpdatedAt)
SELECT NEWID(), seed.Name, seed.Description, SYSUTCDATETIME(), NULL
FROM @SeedDepartments AS seed
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Departments AS existing
    WHERE existing.Name = seed.Name
);

DECLARE @DepartmentIds TABLE
(
    DepartmentNumber int NOT NULL PRIMARY KEY,
    DepartmentId uniqueidentifier NOT NULL
);

INSERT INTO @DepartmentIds (DepartmentNumber, DepartmentId)
SELECT seed.DepartmentNumber, department.Id
FROM @SeedDepartments AS seed
INNER JOIN dbo.Departments AS department ON department.Name = seed.Name;

DECLARE @EngineeringId uniqueidentifier = (SELECT DepartmentId FROM @DepartmentIds WHERE DepartmentNumber = 1);
DECLARE @HumanResourcesId uniqueidentifier = (SELECT DepartmentId FROM @DepartmentIds WHERE DepartmentNumber = 2);
DECLARE @FinanceId uniqueidentifier = (SELECT DepartmentId FROM @DepartmentIds WHERE DepartmentNumber = 3);

-- Keep these first four records stable so existing runs of the earlier seed script remain idempotent.
IF NOT EXISTS (SELECT 1 FROM dbo.Employees WHERE Email = N'maya.chen@example.com')
BEGIN
    INSERT INTO dbo.Employees
        (Id, FirstName, LastName, Email, PhoneNumber, JobTitle, Salary, DateOfJoining, DepartmentId, CreatedAt, UpdatedAt)
    VALUES
        (NEWID(), N'Maya', N'Chen', N'maya.chen@example.com', N'+1 555 0101', N'Software Engineer', 92000.00, '2022-04-18', @EngineeringId, SYSUTCDATETIME(), NULL);
END;

IF NOT EXISTS (SELECT 1 FROM dbo.Employees WHERE Email = N'aarav.shah@example.com')
BEGIN
    INSERT INTO dbo.Employees
        (Id, FirstName, LastName, Email, PhoneNumber, JobTitle, Salary, DateOfJoining, DepartmentId, CreatedAt, UpdatedAt)
    VALUES
        (NEWID(), N'Aarav', N'Shah', N'aarav.shah@example.com', N'+1 555 0102', N'HR Manager', 78000.00, '2021-09-06', @HumanResourcesId, SYSUTCDATETIME(), NULL);
END;

IF NOT EXISTS (SELECT 1 FROM dbo.Employees WHERE Email = N'olivia.brooks@example.com')
BEGIN
    INSERT INTO dbo.Employees
        (Id, FirstName, LastName, Email, PhoneNumber, JobTitle, Salary, DateOfJoining, DepartmentId, CreatedAt, UpdatedAt)
    VALUES
        (NEWID(), N'Olivia', N'Brooks', N'olivia.brooks@example.com', N'+1 555 0103', N'Financial Analyst', 73500.00, '2023-01-23', @FinanceId, SYSUTCDATETIME(), NULL);
END;

IF NOT EXISTS (SELECT 1 FROM dbo.Employees WHERE Email = N'noah.patel@example.com')
BEGIN
    INSERT INTO dbo.Employees
        (Id, FirstName, LastName, Email, PhoneNumber, JobTitle, Salary, DateOfJoining, DepartmentId, CreatedAt, UpdatedAt)
    VALUES
        (NEWID(), N'Noah', N'Patel', N'noah.patel@example.com', N'+1 555 0104', N'QA Engineer', 81000.00, '2022-11-14', @EngineeringId, SYSUTCDATETIME(), NULL);
END;

;WITH EmployeeNumbers AS
(
    SELECT 5 AS EmployeeNumber
    UNION ALL
    SELECT EmployeeNumber + 1
    FROM EmployeeNumbers
    WHERE EmployeeNumber < 100
)
INSERT INTO dbo.Employees
    (Id, FirstName, LastName, Email, PhoneNumber, JobTitle, Salary, DateOfJoining, DepartmentId, CreatedAt, UpdatedAt)
SELECT
    NEWID(),
    N'Employee',
    RIGHT(N'000' + CONVERT(nvarchar(3), number.EmployeeNumber), 3),
    CONCAT(N'employee', RIGHT(N'000' + CONVERT(nvarchar(3), number.EmployeeNumber), 3), N'@example.com'),
    CONCAT(N'+1 555 02', RIGHT(N'00' + CONVERT(nvarchar(2), number.EmployeeNumber % 100), 2)),
    CASE number.EmployeeNumber % 10
        WHEN 0 THEN N'Software Engineer'
        WHEN 1 THEN N'Project Manager'
        WHEN 2 THEN N'HR Specialist'
        WHEN 3 THEN N'Financial Analyst'
        WHEN 4 THEN N'Sales Associate'
        WHEN 5 THEN N'Marketing Coordinator'
        WHEN 6 THEN N'Operations Analyst'
        WHEN 7 THEN N'Support Specialist'
        WHEN 8 THEN N'Systems Administrator'
        ELSE N'Product Analyst'
    END,
    CONVERT(decimal(18, 2), 55000 + (number.EmployeeNumber * 137)),
    DATEADD(DAY, -(number.EmployeeNumber * 11), CONVERT(date, SYSUTCDATETIME())),
    department.DepartmentId,
    SYSUTCDATETIME(),
    NULL
FROM EmployeeNumbers AS number
INNER JOIN @DepartmentIds AS department
    ON department.DepartmentNumber = ((number.EmployeeNumber - 1) % 10) + 1
WHERE NOT EXISTS
(
    SELECT 1
    FROM dbo.Employees AS existing
    WHERE existing.Email = CONCAT(N'employee', RIGHT(N'000' + CONVERT(nvarchar(3), number.EmployeeNumber), 3), N'@example.com')
)
OPTION (MAXRECURSION 100);

COMMIT TRANSACTION;

SELECT department.Name AS Department, COUNT(employee.Id) AS EmployeeCount
FROM dbo.Departments AS department
LEFT JOIN dbo.Employees AS employee ON employee.DepartmentId = department.Id
WHERE department.Name IN
(
    N'Engineering', N'Human Resources', N'Finance', N'Sales', N'Marketing',
    N'Operations', N'Customer Support', N'Information Technology', N'Legal', N'Product'
)
GROUP BY department.Name
ORDER BY department.Name;

SELECT COUNT(*) AS SeededEmployeeCount
FROM dbo.Employees
WHERE Email IN
(
    N'maya.chen@example.com', N'aarav.shah@example.com', N'olivia.brooks@example.com', N'noah.patel@example.com'
)
OR Email LIKE N'employee[0-9][0-9][0-9]@example.com';
