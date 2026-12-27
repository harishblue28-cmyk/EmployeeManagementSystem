using System;
using EmployeeManagementSystem.Data.Persistence.Context;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace EmployeeManagementSystem.Data.Persistence.Migrations
{
    [DbContext(typeof(ApplicationDbContext))]
    [Migration("20261227120000_AddDepartmentsAndJobTitles")]
    public partial class AddDepartmentsAndJobTitles : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Departments",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uniqueidentifier", nullable: false),
                    Name = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    Description = table.Column<string>(type: "nvarchar(500)", maxLength: 500, nullable: true),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table => table.PrimaryKey("PK_Departments", x => x.Id));

            migrationBuilder.CreateIndex(name: "IX_Departments_Name", table: "Departments", column: "Name", unique: true);
            migrationBuilder.RenameColumn(name: "Designation", table: "Employees", newName: "JobTitle");
            migrationBuilder.AddColumn<Guid>(name: "DepartmentId", table: "Employees", type: "uniqueidentifier", nullable: true);
            migrationBuilder.CreateIndex(name: "IX_Employees_DepartmentId", table: "Employees", column: "DepartmentId");
            migrationBuilder.AddForeignKey(name: "FK_Employees_Departments_DepartmentId", table: "Employees", column: "DepartmentId", principalTable: "Departments", principalColumn: "Id", onDelete: ReferentialAction.SetNull);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(name: "FK_Employees_Departments_DepartmentId", table: "Employees");
            migrationBuilder.DropIndex(name: "IX_Employees_DepartmentId", table: "Employees");
            migrationBuilder.DropColumn(name: "DepartmentId", table: "Employees");
            migrationBuilder.RenameColumn(name: "JobTitle", table: "Employees", newName: "Designation");
            migrationBuilder.DropTable(name: "Departments");
        }
    }
}
