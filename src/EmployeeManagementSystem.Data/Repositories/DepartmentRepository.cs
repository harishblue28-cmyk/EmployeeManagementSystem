using EmployeeManagementSystem.Business.Entities;
using EmployeeManagementSystem.Data.Persistence.Context;
using Microsoft.EntityFrameworkCore;

namespace EmployeeManagementSystem.Data.Repositories;

public class DepartmentRepository
{
    private readonly ApplicationDbContext _context;
    public DepartmentRepository(ApplicationDbContext context) => _context = context;

    public async Task<List<Department>> GetAllAsync() => await _context.Departments
        .AsNoTracking().Include(d => d.Employees).OrderBy(d => d.Name).ToListAsync();

    public Task<Department?> GetByIdAsync(Guid id) => _context.Departments
        .AsNoTracking().Include(d => d.Employees).FirstOrDefaultAsync(d => d.Id == id);

    public async Task<Department> AddAsync(Department department)
    {
        _context.Departments.Add(department);
        await _context.SaveChangesAsync();
        return department;
    }

    public async Task<bool> UpdateAsync(Guid id, string name, string? description)
    {
        var department = await _context.Departments.FindAsync(id);
        if (department == null) return false;
        department.Name = name; department.Description = description;
        department.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var department = await _context.Departments.FindAsync(id);
        if (department == null) return false;
        _context.Departments.Remove(department);
        await _context.SaveChangesAsync();
        return true;
    }
}
