using EmployeeManagementSystem.Business.DTOs;
using EmployeeManagementSystem.Business.Entities;
using EmployeeManagementSystem.Data.Repositories;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagementSystem.Controllers;

[Route("api/[controller]")]
[ApiController]
public class EmployeeController : ControllerBase
{
    private readonly EmployeeRepository _employees;
    public EmployeeController(EmployeeRepository employees) => _employees = employees;

    [HttpGet]
    public async Task<ActionResult> GetAll(
        [FromQuery] string? search, [FromQuery] Guid? departmentId,
        [FromQuery] string? jobTitle, [FromQuery] int pageNumber = 1, [FromQuery] int pageSize = 10)
    {
        if (pageNumber < 1) return BadRequest(new ProblemDetails { Title = "Invalid pageNumber", Detail = "pageNumber must be at least 1." });
        if (pageSize is < 1 or > 100) return BadRequest(new ProblemDetails { Title = "Invalid pageSize", Detail = "pageSize must be between 1 and 100." });
        var result = await _employees.SearchAsync(search, departmentId, jobTitle, pageNumber, pageSize);
        return Ok(new { Items = result.Items.Select(ToResponse), result.PageNumber, result.PageSize, result.TotalRecords, result.TotalPages, result.HasPreviousPage, result.HasNextPage });
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<EmployeeResponse>> GetById(Guid id)
    {
        var employee = await _employees.GetByIdAsync(id);
        return employee == null ? NotFound(new ProblemDetails { Title = "Employee not found" }) : Ok(ToResponse(employee));
    }

    [HttpPost]
    public async Task<ActionResult<EmployeeResponse>> Create(EmployeeCreateRequest request)
    {
        if (request.DepartmentId.HasValue && !await _employees.DepartmentExistsAsync(request.DepartmentId.Value))
            return BadRequest(new ProblemDetails { Title = "Invalid departmentId", Detail = "The selected department does not exist." });
        if (request.DateOfJoining == default || request.DateOfJoining > DateTime.UtcNow.Date)
            return BadRequest(new ProblemDetails { Title = "Invalid dateOfJoining", Detail = "Date of joining must be a valid date no later than today." });
        var employee = ToEntity(request);
        await _employees.AddAsync(employee);
        var saved = await _employees.GetByIdAsync(employee.Id) ?? employee;
        return CreatedAtAction(nameof(GetById), new { id = employee.Id }, ToResponse(saved));
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<EmployeeResponse>> Update(Guid id, EmployeeUpdateRequest request)
    {
        if (request.DepartmentId.HasValue && !await _employees.DepartmentExistsAsync(request.DepartmentId.Value))
            return BadRequest(new ProblemDetails { Title = "Invalid departmentId", Detail = "The selected department does not exist." });
        if (request.DateOfJoining == default || request.DateOfJoining > DateTime.UtcNow.Date)
            return BadRequest(new ProblemDetails { Title = "Invalid dateOfJoining", Detail = "Date of joining must be a valid date no later than today." });
        var employee = ToEntity(request); employee.Id = id;
        if (!await _employees.UpdateAsync(employee)) return NotFound(new ProblemDetails { Title = "Employee not found" });
        var saved = await _employees.GetByIdAsync(id);
        return Ok(ToResponse(saved!));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id) => await _employees.DeleteAsync(id)
        ? NoContent()
        : NotFound(new ProblemDetails { Title = "Employee not found" });

    private static Employee ToEntity(EmployeeCreateRequest request) => new()
    {
        FirstName = request.FirstName.Trim(), LastName = request.LastName.Trim(), Email = request.Email.Trim(),
        PhoneNumber = request.PhoneNumber.Trim(), JobTitle = request.JobTitle.Trim(), Salary = request.Salary,
        DateOfJoining = request.DateOfJoining, DepartmentId = request.DepartmentId
    };

    private static EmployeeResponse ToResponse(Employee employee) => new(
        employee.Id, employee.FirstName, employee.LastName, employee.Email, employee.PhoneNumber,
        employee.JobTitle, employee.Salary, employee.DateOfJoining, employee.DepartmentId,
        employee.Department?.Name, employee.CreatedAt, employee.UpdatedAt);
}
