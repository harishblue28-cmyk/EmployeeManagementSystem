using System.ComponentModel.DataAnnotations;

namespace EmployeeManagementSystem.Business.DTOs;

public class EmployeeCreateRequest
{
    [Required, StringLength(100)] public string FirstName { get; init; } = string.Empty;
    [Required, StringLength(100)] public string LastName { get; init; } = string.Empty;
    [Required, EmailAddress, StringLength(254)] public string Email { get; init; } = string.Empty;
    [Phone, StringLength(30)] public string PhoneNumber { get; init; } = string.Empty;
    [Required, StringLength(120)] public string JobTitle { get; init; } = string.Empty;
    [Range(typeof(decimal), "0", "9999999999999999")] public decimal Salary { get; init; }
    public DateTime DateOfJoining { get; init; }
    public Guid? DepartmentId { get; init; }
}

public sealed class EmployeeUpdateRequest : EmployeeCreateRequest
{
}

public sealed record EmployeeResponse(
    Guid Id, string FirstName, string LastName, string Email, string PhoneNumber,
    string JobTitle, decimal Salary, DateTime DateOfJoining, Guid? DepartmentId,
    string? DepartmentName, DateTime CreatedAt, DateTime? UpdatedAt);

public sealed class DepartmentRequest
{
    [Required, StringLength(120)] public string Name { get; init; } = string.Empty;
    [StringLength(500)] public string? Description { get; init; }
}

public sealed record DepartmentResponse(Guid Id, string Name, string? Description, int EmployeeCount);
