using EmployeeManagementSystem.Business.Common;
using EmployeeManagementSystem.Business.Entities;
using EmployeeManagementSystem.Data.Persistence.Context;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagementSystem.Data.Repositories;

public class EmployeeRepository
{
    private readonly ApplicationDbContext _context;

    public EmployeeRepository(ApplicationDbContext context) => _context = context;

    public async Task<PagedResponse<Employee>> SearchAsync(
        string? search, Guid? departmentId, string? jobTitle, int pageNumber, int pageSize)
    {
        var query = _context.Employees.AsNoTracking().Include(e => e.Department).AsQueryable();
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(e => e.FirstName.Contains(term) || e.LastName.Contains(term) ||
                e.Email.Contains(term) || e.JobTitle.Contains(term));
        }
        if (departmentId.HasValue) query = query.Where(e => e.DepartmentId == departmentId);
        if (!string.IsNullOrWhiteSpace(jobTitle))
            query = query.Where(e => e.JobTitle.Contains(jobTitle.Trim()));

        var total = await query.CountAsync();
        var items = await query.OrderBy(e => e.LastName).ThenBy(e => e.FirstName)
            .Skip((pageNumber - 1) * pageSize).Take(pageSize).ToListAsync();
        return new PagedResponse<Employee>
        {
            Items = items, PageNumber = pageNumber, PageSize = pageSize, TotalRecords = total
        };
    }

    public Task<Employee?> GetByIdAsync(Guid id) => _context.Employees.AsNoTracking()
        .Include(e => e.Department).FirstOrDefaultAsync(e => e.Id == id);

    public async Task<Employee> AddAsync(Employee employee)
    {
        _context.Employees.Add(employee);
        await _context.SaveChangesAsync();
        return employee;
    }

    public async Task<bool> UpdateAsync(Employee employee)
    {
        var existing = await _context.Employees.FirstOrDefaultAsync(e => e.Id == employee.Id);
        if (existing == null) return false;
        existing.FirstName = employee.FirstName; existing.LastName = employee.LastName;
        existing.Email = employee.Email; existing.PhoneNumber = employee.PhoneNumber;
        existing.JobTitle = employee.JobTitle; existing.Salary = employee.Salary;
        existing.DateOfJoining = employee.DateOfJoining; existing.DepartmentId = employee.DepartmentId;
        existing.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var employee = await _context.Employees.FirstOrDefaultAsync(e => e.Id == id);
        if (employee == null) return false;
        _context.Employees.Remove(employee);
        await _context.SaveChangesAsync();
        return true;
    }

    public Task<bool> DepartmentExistsAsync(Guid id) => _context.Departments.AnyAsync(d => d.Id == id);
}
