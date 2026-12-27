using EmployeeManagementSystem.Business.DTOs;
using EmployeeManagementSystem.Business.Entities;
using EmployeeManagementSystem.Data.Repositories;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeManagementSystem.Controllers;

[Route("api/[controller]")]
[ApiController]
public class DepartmentController : ControllerBase
{
    private readonly DepartmentRepository _departments;
    public DepartmentController(DepartmentRepository departments) => _departments = departments;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<DepartmentResponse>>> GetAll() =>
        Ok((await _departments.GetAllAsync()).Select(ToResponse));

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<DepartmentResponse>> GetById(Guid id)
    {
        var department = await _departments.GetByIdAsync(id);
        return department == null ? NotFound(new ProblemDetails { Title = "Department not found" }) : Ok(ToResponse(department));
    }

    [HttpPost]
    public async Task<ActionResult<DepartmentResponse>> Create(DepartmentRequest request)
    {
        var department = await _departments.AddAsync(new Department { Name = request.Name.Trim(), Description = request.Description?.Trim() });
        return CreatedAtAction(nameof(GetById), new { id = department.Id }, ToResponse(department));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, DepartmentRequest request) =>
        await _departments.UpdateAsync(id, request.Name.Trim(), request.Description?.Trim())
            ? NoContent()
            : NotFound(new ProblemDetails { Title = "Department not found" });

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id) => await _departments.DeleteAsync(id)
        ? NoContent()
        : NotFound(new ProblemDetails { Title = "Department not found" });

    private static DepartmentResponse ToResponse(Department d) => new(d.Id, d.Name, d.Description, d.Employees.Count);
}
