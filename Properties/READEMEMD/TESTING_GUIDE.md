# Testing Guide - Employee Leave Management API

## Prerequisites
- Visual Studio 2026 or later
- .NET 10 SDK
- SQLite database (leave.db)

## Getting Started

### 1. Build the Project
```bash
cd "C:\Users\ankit.c.srivastav\source\repos\EmployeeLeaveM\"
dotnet build
```

### 2. Run the Application
```bash
dotnet run
```

Application will start at: `https://localhost:5001` or `http://localhost:5000`

### 3. Access Swagger UI
Navigate to: `https://localhost:5001/swagger/ui`

---

## Test Accounts

| Account | Username | Password | Role | FullName |
|---------|----------|----------|------|----------|
| Employee | employee1 | password | Employee | John Doe |
| Manager | manager1 | password | password | Jane Smith |

---

## Testing Scenarios

### Scenario 1: User Authentication

#### Test 1.1: Login as Employee
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "employee1",
  "password": "password"
}
```

**Expected Response (200 OK):**
```json
{
  "id": 1,
  "username": "employee1",
  "fullName": "John Doe",
  "role": "Employee"
}
```

#### Test 1.2: Login as Manager
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "manager1",
  "password": "password"
}
```

**Expected Response (200 OK):**
```json
{
  "id": 2,
  "username": "manager1",
  "fullName": "Jane Smith",
  "role": "Manager"
}
```

#### Test 1.3: Invalid Credentials
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "employee1",
  "password": "wrongpassword"
}
```

**Expected Response (401 Unauthorized):**
```json
{
  "message": "Invalid credentials"
}
```

---

### Scenario 2: Apply Leave

#### Test 2.1: Apply Valid Leave
```http
POST /api/leaves/apply
Content-Type: application/json

{
  "userId": 1,
  "startDate": "2026-06-01",
  "endDate": "2026-06-05",
  "reason": "Summer Vacation"
}
```

**Expected Response (200 OK):**
```json
{
  "id": 1,
  "userId": 1,
  "startDate": "2026-06-01",
  "endDate": "2026-06-05",
  "status": "Pending"
}
```

**Save the Leave ID for use in subsequent tests (should be 1)**

#### Test 2.2: Apply Another Leave (Non-overlapping)
```http
POST /api/leaves/apply
Content-Type: application/json

{
  "userId": 1,
  "startDate": "2026-06-10",
  "endDate": "2026-06-12",
  "reason": "Personal days"
}
```

**Expected Response (200 OK):**
```json
{
  "id": 2,
  "userId": 1,
  "startDate": "2026-06-10",
  "endDate": "2026-06-12",
  "status": "Pending"
}
```

#### Test 2.3: Invalid Leave (End Date Before Start Date)
```http
POST /api/leaves/apply
Content-Type: application/json

{
  "userId": 1,
  "startDate": "2026-06-10",
  "endDate": "2026-06-05",
  "reason": "Invalid dates"
}
```

**Expected Response (400 Bad Request):**
```json
{
  "message": "EndDate must be >= StartDate"
}
```

---

### Scenario 3: Approve Leave Process

#### Test 3.1: Get Pending Leaves (Manager Dashboard)
```http
GET /api/leaves/pending
```

**Expected Response (200 OK):**
```json
[
  {
	"leaveId": 1,
	"employeeId": 1,
	"employeeName": "John Doe",
	"startDate": "2026-06-01",
	"endDate": "2026-06-05",
	"reason": "Summer Vacation",
	"status": "Pending",
	"duration": 5
  },
  {
	"leaveId": 2,
	"employeeId": 1,
	"employeeName": "John Doe",
	"startDate": "2026-06-10",
	"endDate": "2026-06-12",
	"reason": "Personal days",
	"status": "Pending",
	"duration": 3
  }
]
```

#### Test 3.2: Approve First Leave
```http
POST /api/leaves/1/approve
Content-Type: application/json

{
  "approverId": 2
}
```

**Expected Response (200 OK):**
```json
{
  "id": 1,
  "status": "Approved",
  "approvedBy": 2,
  "approvedOn": "2026-06-20T10:30:00Z"
}
```

#### Test 3.3: Get Pending Leaves After Approval
```http
GET /api/leaves/pending
```

**Expected Response (200 OK):**
```json
[
  {
	"leaveId": 2,
	"employeeId": 1,
	"employeeName": "John Doe",
	"startDate": "2026-06-10",
	"endDate": "2026-06-12",
	"reason": "Personal days",
	"status": "Pending",
	"duration": 3
  }
]
```

**Note: Leave ID 1 is no longer pending (It's Approved)**

#### Test 3.4: Try to Approve Already Approved Leave
```http
POST /api/leaves/1/approve
Content-Type: application/json

{
  "approverId": 2
}
```

**Expected Response (400 Bad Request):**
```json
{
  "message": "Leave already approved"
}
```

#### Test 3.5: Try to Approve as Non-Manager
```http
POST /api/leaves/2/approve
Content-Type: application/json

{
  "approverId": 1
}
```

**Expected Response (400 Bad Request):**
```json
{
  "message": "Approver is not a manager"
}
```

---

### Scenario 4: Overlapping Leave Validation

#### Test 4.1: Create Test Setup
First, ensure we have an approved leave:
```http
POST /api/leaves/apply
Content-Type: application/json

{
  "userId": 1,
  "startDate": "2026-07-01",
  "endDate": "2026-07-05",
  "reason": "July vacation"
}
```

Then approve it (leave ID 3):
```http
POST /api/leaves/3/approve
Content-Type: application/json

{
  "approverId": 2
}
```

#### Test 4.2: Try to Apply Overlapping Leave
```http
POST /api/leaves/apply
Content-Type: application/json

{
  "userId": 1,
  "startDate": "2026-07-03",
  "endDate": "2026-07-07",
  "reason": "Overlaps with July 1-5"
}
```

**Expected Response (400 Bad Request):**
```json
{
  "message": "Overlapping leave already exists."
}
```

#### Test 4.3: Apply Non-Overlapping Leave
```http
POST /api/leaves/apply
Content-Type: application/json

{
  "userId": 1,
  "startDate": "2026-07-10",
  "endDate": "2026-07-12",
  "reason": "After approved leave"
}
```

**Expected Response (200 OK):**
```json
{
  "id": 4,
  "userId": 1,
  "startDate": "2026-07-10",
  "endDate": "2026-07-12",
  "status": "Pending"
}
```

---

### Scenario 5: Reject Leave with Reason

#### Test 5.1: Reject Pending Leave
```http
POST /api/leaves/2/reject
Content-Type: application/json

{
  "approverId": 2,
  "rejectionReason": "Budget constraints in Q2"
}
```

**Expected Response (200 OK):**
```json
{
  "id": 2,
  "status": "Rejected",
  "rejectedBy": 2,
  "rejectedOn": "2026-06-20T10:35:00Z",
  "rejectionReason": "Budget constraints in Q2"
}
```

#### Test 5.2: Try to Reject Without Reason
```http
POST /api/leaves/4/reject
Content-Type: application/json

{
  "approverId": 2,
  "rejectionReason": ""
}
```

**Expected Response (400 Bad Request):**
```json
{
  "message": "Rejection reason is required"
}
```

#### Test 5.3: Try to Reject Already Rejected Leave
```http
POST /api/leaves/2/reject
Content-Type: application/json

{
  "approverId": 2,
  "rejectionReason": "Another reason"
}
```

**Expected Response (400 Bad Request):**
```json
{
  "message": "Leave already rejected"
}
```

#### Test 5.4: Try to Reject Already Approved Leave
```http
POST /api/leaves/1/reject
Content-Type: application/json

{
  "approverId": 2,
  "rejectionReason": "Cannot reject approved"
}
```

**Expected Response (400 Bad Request):**
```json
{
  "message": "Cannot reject an approved leave"
}
```

---

### Scenario 6: Employee Leave History

#### Test 6.1: Get Complete Leave History
```http
GET /api/leaves/user/1
```

**Expected Response (200 OK):**
```json
[
  {
	"leaveId": 1,
	"employeeId": 1,
	"employeeName": "John Doe",
	"startDate": "2026-06-01",
	"endDate": "2026-06-05",
	"reason": "Summer Vacation",
	"status": "Approved",
	"duration": 5,
	"approvedBy": 2,
	"approvedOn": "2026-06-20T10:30:00Z",
	"rejectedBy": null,
	"rejectedOn": null,
	"rejectionReason": null
  },
  {
	"leaveId": 2,
	"employeeId": 1,
	"employeeName": "John Doe",
	"startDate": "2026-06-10",
	"endDate": "2026-06-12",
	"reason": "Personal days",
	"status": "Rejected",
	"duration": 3,
	"approvedBy": null,
	"approvedOn": null,
	"rejectedBy": 2,
	"rejectedOn": "2026-06-20T10:35:00Z",
	"rejectionReason": "Budget constraints in Q2"
  },
  {
	"leaveId": 3,
	"employeeId": 1,
	"employeeName": "John Doe",
	"startDate": "2026-07-01",
	"endDate": "2026-07-05",
	"reason": "July vacation",
	"status": "Approved",
	"duration": 5,
	"approvedBy": 2,
	"approvedOn": "2026-06-20T10:32:00Z",
	"rejectedBy": null,
	"rejectedOn": null,
	"rejectionReason": null
  }
]
```

#### Test 6.2: Get History for Non-existent User
```http
GET /api/leaves/user/999
```

**Expected Response (404 Not Found):**
```json
{
  "message": "No leave history found for user"
}
```

---

### Scenario 7: Edge Cases

#### Test 7.1: Leave with No Reason
```http
POST /api/leaves/apply
Content-Type: application/json

{
  "userId": 1,
  "startDate": "2026-08-01",
  "endDate": "2026-08-03",
  "reason": null
}
```

**Expected Response (200 OK):**
```json
{
  "id": 5,
  "userId": 1,
  "startDate": "2026-08-01",
  "endDate": "2026-08-03",
  "status": "Pending"
}
```

#### Test 7.2: Single Day Leave
```http
POST /api/leaves/apply
Content-Type: application/json

{
  "userId": 1,
  "startDate": "2026-08-10",
  "endDate": "2026-08-10",
  "reason": "Single day off"
}
```

**Expected Response (200 OK):**
- Duration should be 1

#### Test 7.3: Approve Non-existent Leave
```http
POST /api/leaves/999/approve
Content-Type: application/json

{
  "approverId": 2
}
```

**Expected Response (404 Not Found):**
```json
{
  "message": "Leave not found"
}
```

#### Test 7.4: Approve with Non-existent Manager
```http
POST /api/leaves/5/approve
Content-Type: application/json

{
  "approverId": 999
}
```

**Expected Response (404 Not Found):**
```json
{
  "message": "Approver not found"
}
```

---

## Test Automation Script (PowerShell)

```powershell
# Save as test-api.ps1

$baseUrl = "http://localhost:5000"

# Test 1: Login
Write-Host "Test 1: Login" -ForegroundColor Green
$loginResponse = Invoke-WebRequest -Uri "$baseUrl/api/auth/login" `
	-Method Post `
	-ContentType "application/json" `
	-Body '{"username":"employee1","password":"password"}'
Write-Host $loginResponse.Content | ConvertFrom-Json

# Test 2: Apply Leave
Write-Host "Test 2: Apply Leave" -ForegroundColor Green
$applyResponse = Invoke-WebRequest -Uri "$baseUrl/api/leaves/apply" `
	-Method Post `
	-ContentType "application/json" `
	-Body '{"userId":1,"startDate":"2026-06-01","endDate":"2026-06-05","reason":"Vacation"}'
Write-Host $applyResponse.Content | ConvertFrom-Json

# Test 3: Get Pending Leaves
Write-Host "Test 3: Get Pending Leaves" -ForegroundColor Green
$pendingResponse = Invoke-WebRequest -Uri "$baseUrl/api/leaves/pending" `
	-Method Get
Write-Host $pendingResponse.Content | ConvertFrom-Json

Write-Host "All tests completed!" -ForegroundColor Cyan
```

---

## Quick Test Commands (HTTP File)

Use the provided `EmployeeLeaveM.http` file in Visual Studio to test all scenarios quickly with the play button.

---

## Troubleshooting

### Database Issues
```bash
# Reset database
dotnet ef database drop --force
dotnet ef database update
```

### Port Issues
If port 5000/5001 is already in use:
```bash
# Check what's using the port
netstat -ano | findstr :5000
```

### Clean Build
```bash
dotnet clean
dotnet build
```

### View Database Contents (SQLite)
```bash
# Install SQLite CLI
sqlite3 leave.db

# View users
SELECT * FROM Users;

# View leaves
SELECT * FROM Leaves;
```

---

## Performance Testing

### Load Testing Considerations
- Pending leaves query returns all with joins
- Consider adding pagination for large datasets
- Add caching for frequently accessed data

### Database Indexes
Current indexes on: `UserId, StartDate, EndDate`

---

## Success Criteria Checklist

- [ ] All 5 main workflows execute without errors
- [ ] Overlapping leave validation works correctly
- [ ] Manager can only approve/reject (not employee)
- [ ] Rejection reason is mandatory
- [ ] Employee names appear in manager dashboard
- [ ] Complete leave history shows all fields
- [ ] HTTP status codes are correct (200, 400, 404, 500)
- [ ] Error messages match requirements exactly
- [ ] Database migrations applied successfully
- [ ] Build succeeds with no warnings

