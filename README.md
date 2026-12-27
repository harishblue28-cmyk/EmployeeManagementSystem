# Employee Management System

ASP.NET Core Web API for managing employees and departments.

## Projects

- `src/EmployeeManagementSystem` — API and Swagger UI
- `src/EmployeeManagementSystem.Business` — entities, DTOs, and shared models
- `src/EmployeeManagementSystem.Data` — Entity Framework Core, SQL Server, repositories, and migrations

## Build and run

From this directory:

```powershell
dotnet restore EmployeeManagementSystem.slnx
dotnet build EmployeeManagementSystem.slnx
dotnet run --project src/EmployeeManagementSystem
```

In development, Swagger UI is available at `/swagger`.

## Database migrations

Apply migrations to the configured SQL Server database with:

```powershell
dotnet ef database update --project src/EmployeeManagementSystem.Data --startup-project src/EmployeeManagementSystem
```

After applying migrations, run [`database/seed.sql`](database/seed.sql) in SQL Server Management Studio to insert 10 sample departments and 100 sample employees. The script skips departments already present by name and employees already present by email, so it can be run again without duplicating its sample rows.

Configure the `DefaultConnection` connection string in the API project's appsettings or through user secrets/environment configuration.
