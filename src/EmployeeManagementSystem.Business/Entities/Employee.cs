
using EmployeeManagementSystem.Business.Common;

namespace EmployeeManagementSystem.Business.Entities;

public class Employee : BaseEntity
{
    public string FirstName { get; set; } = string.Empty;

    public string LastName { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string PhoneNumber { get; set; } = string.Empty;

    public string JobTitle { get; set; } = string.Empty;

    public Guid? DepartmentId { get; set; }

    public Department? Department { get; set; }

    public decimal Salary { get; set; }

    public DateTime DateOfJoining { get; set; }
}
