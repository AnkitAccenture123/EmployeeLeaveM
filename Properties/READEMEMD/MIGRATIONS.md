EF Core Migrations and Schema Notes
=================================

This project targets .NET 10 and uses EF Core. After the mapping changes to the Leave entity (DateOnly -> date, DateTime -> datetime2), run a migration to update the database schema.

Recommended commands (run from repository root):

1. Install EF tools (if not already):

   dotnet tool install --global dotnet-ef

2. Add a migration (name it clearly):

   dotnet ef migrations add AddLeaveMappings -p EmployeeLeaveM.csproj -s EmployeeLeaveM.csproj

3. Apply the migration to the database:

   dotnet ef database update -p EmployeeLeaveM.csproj -s EmployeeLeaveM.csproj

Notes and expected schema for the Leaves table
- Id: int (PK)
- UserId: int (FK to Users.Id)
- StartDate: date
- EndDate: date
- Status: int (enum)
- Reason: nvarchar(max) (nullable)
- ApprovedBy: int (nullable)
- ApprovedOn: datetime2 (nullable)
- RejectedBy: int (nullable)
- RejectedOn: datetime2 (nullable)

Important
- Back up your database before applying migrations in production.
- Overlap constraints cannot be expressed as a simple DB constraint; the service layer enforces them. Consider adding application-level or trigger-based protections if you need DB-level enforcement.
