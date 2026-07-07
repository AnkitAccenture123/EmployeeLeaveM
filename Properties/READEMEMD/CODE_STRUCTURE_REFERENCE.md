# Quick Reference - Code Structure Overview

## Directory Structure
```
EmployeeLeaveM/
├── Controllers/
│   ├── AuthController.cs ✓ (REFACTORED)
│   └── LeavesController.cs ✓ (ENHANCED)
├── Models/
│   ├── User.cs ✓ (UPDATED: Added FullName)
│   └── Leave.cs ✓ (UPDATED: Added RejectionReason)
├── DTOs/
│   ├── LoginRequest.cs (Existing)
│   ├── LoginResponseDto.cs ✓ (NEW)
│   ├── ApplyLeaveRequest.cs (Existing)
│   ├── ApproveLeaveDto.cs ✓ (NEW)
│   ├── RejectLeaveDto.cs ✓ (NEW)
│   ├── LeaveResponseDto.cs ✓ (NEW)
│   └── LeaveHistoryResponseDto.cs ✓ (NEW)
├── Repositories/
│   ├── ILeaveRepository.cs ✓ (UPDATED)
│   ├── LeaveRepository.cs ✓ (UPDATED)
│   ├── IUserRepository.cs ✓ (UPDATED)
│   └── UserRepository.cs ✓ (UPDATED)
├── Services/
│   ├── ILeaveService.cs ✓ (UPDATED)
│   ├── LeaveService.cs ✓ (UPDATED)
│   ├── IUserService.cs ✓ (NEW)
│   └── UserService.cs ✓ (NEW)
├── Data/
│   └── AppDbContext.cs ✓ (UPDATED: Seed data)
├── Migrations/
│   └── 20260620085035_AddUserFullNameAndLeaveRejectionReason.cs ✓ (NEW)
├── Program.cs ✓ (UPDATED: Service registration)
├── EmployeeLeaveM.http ✓ (UPDATED: Test examples)
├── IMPLEMENTATION_GUIDE.md ✓ (NEW: Full documentation)
└── WEEK2_IMPLEMENTATION_COMPLETE.md ✓ (NEW: Summary)
```

## Key Implementation Details

### 1. Model Changes

**User Model**
```csharp
public class User
{
	public int Id { get; set; }
	public string Username { get; set; } = null!;
	public string Password { get; set; } = null!;
	public string FullName { get; set; } = null!;  // ← NEW
	public Role Role { get; set; }
}
```

**Leave Model**
```csharp
public class Leave
{
	public int Id { get; set; }
	public int UserId { get; set; }
	public DateOnly StartDate { get; set; }
	public DateOnly EndDate { get; set; }
	public LeaveStatus Status { get; set; } = LeaveStatus.Pending;
	public string? Reason { get; set; }
	public int? ApprovedBy { get; set; }
	public DateTime? ApprovedOn { get; set; }
	public int? RejectedBy { get; set; }
	public DateTime? RejectedOn { get; set; }
	public string? RejectionReason { get; set; }  // ← NEW

	[NotMapped]
	public int Duration => (EndDate.ToDateTime(TimeOnly.MinValue) - StartDate.ToDateTime(TimeOnly.MinValue)).Days + 1;
}
```

### 2. Service Layer Pattern

**ILeaveService Methods**
```csharp
// Existing
Task<Leave> ApplyAsync(int userId, DateOnly start, DateOnly end, string? reason);
Task<Leave> ApproveAsync(int leaveId, int approverId);
Task<Leave> RejectAsync(int leaveId, int approverId, string rejectionReason);  // ← UPDATED
Task<List<Leave>> GetByUserIdAsync(int userId);

// NEW
Task<List<LeaveResponseDto>> GetPendingAsync();
Task<List<LeaveHistoryResponseDto>> GetUserHistoryAsync(int userId);
```

**IUserService Methods (NEW)**
```csharp
Task<User?> GetByIdAsync(int id);
Task<User?> AuthenticateAsync(string username, string password);
```

### 3. Repository Pattern

**ILeaveRepository New Methods**
```csharp
Task<List<LeaveResponseDto>> GetPendingAsync();
Task<List<LeaveHistoryResponseDto>> GetUserHistoryAsync(int userId);
```

**Implementation Uses LINQ JOIN**
```csharp
public async Task<List<LeaveResponseDto>> GetPendingAsync()
{
	return await _db.Leaves
		.Where(l => l.Status == LeaveStatus.Pending)
		.Join(
			_db.Users,
			leave => leave.UserId,
			user => user.Id,
			(leave, user) => new LeaveResponseDto
			{
				LeaveId = leave.Id,
				EmployeeId = leave.UserId,
				EmployeeName = user.FullName,
				StartDate = leave.StartDate,
				EndDate = leave.EndDate,
				Reason = leave.Reason,
				Status = leave.Status.ToString(),
				Duration = leave.Duration
			}
		)
		.OrderByDescending(l => l.StartDate)
		.ToListAsync();
}
```

### 4. API Endpoint Mapping

```csharp
// New Endpoints
GET    /api/leaves/pending                      → GetPending()
GET    /api/leaves/user/{userId}                → GetUserHistory()
POST   /api/leaves/apply                        → Apply()
POST   /api/leaves/{id}/approve                 → Approve()      [UPDATED]
POST   /api/leaves/{id}/reject                  → Reject()       [UPDATED]

// Changed from query params to body
// Before: POST /api/leaves/{id}/approve?approverId=2
// After:  POST /api/leaves/{id}/approve with ApproveLeaveDto body

// Before: POST /api/leaves/{id}/reject?approverId=2
// After:  POST /api/leaves/{id}/reject with RejectLeaveDto body
```

### 5. Request/Response DTOs

**ApproveLeaveDto**
```csharp
{
  "approverId": int
}
```

**RejectLeaveDto**
```csharp
{
  "approverId": int,
  "rejectionReason": string  // required
}
```

**LeaveResponseDto** (Manager Dashboard)
```csharp
{
  "leaveId": int,
  "employeeId": int,
  "employeeName": string,     // from join
  "startDate": DateOnly,
  "endDate": DateOnly,
  "reason": string?,
  "status": string,
  "duration": int
}
```

**LeaveHistoryResponseDto** (Employee History)
```csharp
{
  "leaveId": int,
  "employeeId": int,
  "employeeName": string,     // from join
  "startDate": DateOnly,
  "endDate": DateOnly,
  "reason": string?,
  "status": string,
  "duration": int,
  "approvedBy": int?,         // NEW
  "approvedOn": DateTime?,    // NEW
  "rejectedBy": int?,         // NEW
  "rejectedOn": DateTime?,    // NEW
  "rejectionReason": string?  // NEW
}
```

### 6. Validation Logic

**Overlapping Leave Check**
```csharp
// In LeaveService.ApplyAsync()
var overlap = await _repo.AnyOverlapWithApprovedAsync(userId, start, end);
if (overlap) throw new InvalidOperationException("Overlapping leave already exists.");
```

**Rejection Reason Validation**
```csharp
// In LeaveService.RejectAsync()
if (string.IsNullOrWhiteSpace(rejectionReason))
	throw new ArgumentException("Rejection reason is required");
```

**Manager Authorization**
```csharp
// In both ApproveAsync and RejectAsync
var approver = await _userRepo.GetByIdAsync(approverId);
if (approver.Role != Models.Role.Manager)
	throw new InvalidOperationException("Approver is not a manager");
```

### 7. Program.cs Configuration

```csharp
// Register all services
builder.Services.AddScoped<ILeaveRepository, LeaveRepository>();
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<ILeaveService, LeaveService>();
builder.Services.AddScoped<IUserService, UserService>();    // ← NEW
```

### 8. Error Handling

**Controller Pattern**
```csharp
[HttpPost("{id}/approve")]
public async Task<IActionResult> Approve(int id, [FromBody] ApproveLeaveDto dto)
{
	try
	{
		var leave = await _service.ApproveAsync(id, dto.ApproverId);
		return Ok(new { leave.Id, Status = leave.Status.ToString(), ... });
	}
	catch (KeyNotFoundException ex)
	{
		return NotFound(new { message = ex.Message });           // 404
	}
	catch (InvalidOperationException ex)
	{
		return BadRequest(new { message = ex.Message });         // 400
	}
	catch (Exception)
	{
		return StatusCode(500, new { message = "..." });         // 500
	}
}
```

### 9. Database Migration

**Migration Created:**
```
20260620085035_AddUserFullNameAndLeaveRejectionReason

Changes:
- ALTER TABLE Users ADD FullName TEXT NOT NULL DEFAULT ''
- ALTER TABLE Leaves ADD RejectionReason TEXT NULL
- UPDATE Users SET FullName = 'John Doe' WHERE Id = 1
- UPDATE Users SET FullName = 'Jane Smith' WHERE Id = 2
```

---

## Workflow Examples

### Workflow 1: Approve Leave
```
1. Employee logs in
2. Employee applies for leave (June 1-5)
   Status: Pending
3. Manager sees pending leave in dashboard
   GET /api/leaves/pending
4. Manager approves leave
   POST /api/leaves/{id}/approve
   Status → Approved, ApprovedBy, ApprovedOn set
5. Employee checks history
   GET /api/leaves/user/{userId}
   Sees approved status and approval date
```

### Workflow 2: Prevent Overlapping Leaves
```
1. Employee applies for leave: June 1-5 → Gets Approved
2. Employee tries to apply: June 3-7
   Response: 400 "Overlapping leave already exists."
3. Employee applies: June 8-10 → Success (no overlap)
```

### Workflow 3: Reject with Reason
```
1. Manager rejects leave
   POST /api/leaves/{id}/reject
   Body: { "approverId": 2, "rejectionReason": "Budget constraints" }
2. Status → Rejected
   RejectedBy, RejectedOn, RejectionReason all populated
3. Employee views rejection in history
   Sees complete rejection details
```

---

## Testing Checklist

- [ ] Login as employee
- [ ] Login as manager
- [ ] Apply leave successfully
- [ ] Apply overlapping leave (should fail)
- [ ] Get pending leaves (manager)
- [ ] Get leave history (employee)
- [ ] Approve leave (manager)
- [ ] View approved leave in history
- [ ] Try to approve already approved (should fail)
- [ ] Reject leave with reason (manager)
- [ ] View rejected leave with reason in history
- [ ] Try to reject already approved (should fail)
- [ ] Try to approve already rejected (should fail)
- [ ] Try to reject without reason (should fail)
- [ ] Try to approve as non-manager (should fail)

---

## Performance Considerations

✓ Database indexes on: UserId, StartDate, EndDate
✓ Async/await used throughout
✓ LINQ queries optimized with joins done in database
✓ Proper null checks and validations
✓ No N+1 query problems due to JOIN queries

---

## Security Notes (For Future)

⚠️ Current implementation uses plain text passwords (demo only)
⚠️ No JWT authentication (add for production)
⚠️ No HTTPS in local development
⚠️ Add [Authorize] attributes for production
⚠️ Implement role-based access control (RBAC)
⚠️ Use BCrypt or similar for password hashing
⚠️ Add rate limiting
⚠️ Sanitize inputs
⚠️ Add CORS configuration if needed

