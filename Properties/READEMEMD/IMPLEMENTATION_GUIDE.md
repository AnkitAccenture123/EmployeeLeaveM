cd frontend
   npm install
   npm run dev# Employee Leave Management System - Week 2 Implementation

## Overview
This document outlines the Week 2 enhancements to the Employee Leave Management API, including leave approval workflows, validation, and manager dashboard functionality.

## Database Schema

### Users Table
- `Id` (int, Primary Key)
- `Username` (string, Required)
- `Password` (string, Required) - *Note: Plain text for demo only, use hashing in production*
- `FullName` (string, Required)
- `Role` (enum: Employee, Manager)

### Leaves Table
- `Id` (int, Primary Key)
- `UserId` (int, Foreign Key)
- `StartDate` (date)
- `EndDate` (date)
- `Reason` (string, Optional)
- `Status` (enum: Pending, Approved, Rejected)
- `ApprovedBy` (int, Foreign Key - Manager UserId, Nullable)
- `ApprovedOn` (datetime2, Nullable)
- `RejectedBy` (int, Foreign Key - Manager UserId, Nullable)
- `RejectedOn` (datetime2, Nullable)
- `RejectionReason` (string, Nullable)

## API Endpoints

### Authentication

#### Login
```
POST /api/auth/login
Content-Type: application/json

Request:
{
  "username": "employee1",
  "password": "password"
}

Response (200 OK):
{
  "id": 1,
  "username": "employee1",
  "fullName": "John Doe",
  "role": "Employee"
}

Response (401 Unauthorized):
{
  "message": "Invalid credentials"
}
```

### Leave Management

#### 1. Apply for Leave
```
POST /api/leaves/apply
Content-Type: application/json

Request:
{
  "userId": 1,
  "startDate": "2026-06-01",
  "endDate": "2026-06-05",
  "reason": "Vacation"
}

Response (200 OK):
{
  "id": 1,
  "userId": 1,
  "startDate": "2026-06-01",
  "endDate": "2026-06-05",
  "status": "Pending"
}

Error Responses:
- 400 Bad Request: "EndDate must be >= StartDate"
- 400 Bad Request: "Overlapping leave already exists."
- 500 Internal Server Error: Unexpected error
```

#### 2. Get Pending Leaves (Manager Dashboard)
```
GET /api/leaves/pending

Response (200 OK):
[
  {
	"leaveId": 1,
	"employeeId": 1,
	"employeeName": "John Doe",
	"startDate": "2026-06-01",
	"endDate": "2026-06-05",
	"reason": "Vacation",
	"status": "Pending",
	"duration": 5
  }
]

Response (200 OK - Empty):
[]
```

#### 3. Get Employee Leave History
```
GET /api/leaves/user/{userId}

Response (200 OK):
[
  {
	"leaveId": 1,
	"employeeId": 1,
	"employeeName": "John Doe",
	"startDate": "2026-06-01",
	"endDate": "2026-06-05",
	"reason": "Vacation",
	"status": "Pending",
	"duration": 5,
	"approvedBy": null,
	"approvedOn": null,
	"rejectedBy": null,
	"rejectedOn": null,
	"rejectionReason": null
  }
]

Error Responses:
- 404 Not Found: "No leave records found for user"
- 500 Internal Server Error: Unexpected error
```

#### 4. Approve Leave
```
POST /api/leaves/{id}/approve
Content-Type: application/json

Request:
{
  "approverId": 2
}

Response (200 OK):
{
  "id": 1,
  "status": "Approved",
  "approvedBy": 2,
  "approvedOn": "2026-06-20T10:30:00Z"
}

Error Responses:
- 404 Not Found: "Leave not found"
- 404 Not Found: "Approver not found"
- 400 Bad Request: "Leave already approved"
- 400 Bad Request: "Cannot approve a rejected leave"
- 400 Bad Request: "Approver is not a manager"
- 400 Bad Request: "Approving would overlap with another approved leave"
- 500 Internal Server Error: Unexpected error
```

#### 5. Reject Leave
```
POST /api/leaves/{id}/reject
Content-Type: application/json

Request:
{
  "approverId": 2,
  "rejectionReason": "Budget constraints"
}

Response (200 OK):
{
  "id": 1,
  "status": "Rejected",
  "rejectedBy": 2,
  "rejectedOn": "2026-06-20T10:30:00Z",
  "rejectionReason": "Budget constraints"
}

Error Responses:
- 404 Not Found: "Leave not found"
- 404 Not Found: "Approver not found"
- 400 Bad Request: "Leave already rejected"
- 400 Bad Request: "Cannot reject an approved leave"
- 400 Bad Request: "Approver is not a manager"
- 400 Bad Request: "Rejection reason is required"
- 500 Internal Server Error: Unexpected error
```

## Business Logic

### Overlapping Leave Validation
- Prevents employees from applying for overlapping leave requests with already approved leaves
- Employees can have multiple pending leaves, but they cannot be approved if they overlap with any existing approved leave
- Example:
  - Existing Approved Leave: June 1-5, 2026
  - New Leave Request: June 3-7, 2026
  - Result: Rejected with message "Overlapping leave already exists."

### Leave Approval Workflow
1. Employee applies for leave → Status: Pending
2. Manager approves leave → Status: Approved, ApprovedBy & ApprovedOn recorded
3. Or Manager rejects leave → Status: Rejected, RejectedBy, RejectedOn & RejectionReason recorded

### Manager Validations
- Only users with Role = "Manager" can approve/reject leaves
- Cannot approve a leave that is already approved or rejected
- Cannot reject a leave that is already approved or rejected
- Rejection reason is mandatory

## Architecture

### Design Patterns Used
1. **Repository Pattern**: Encapsulates data access logic
2. **Service Pattern**: Contains business logic
3. **DTO Pattern**: Separate request/response objects from domain models

### Layers
- **Controllers**: Handle HTTP requests/responses
- **Services**: Implement business logic and validation
- **Repositories**: Handle database operations
- **Models**: Domain entities (User, Leave)
- **DTOs**: Data transfer objects for API contracts

## Testing Examples

### Scenario 1: Successful Leave Approval Workflow
```
1. Login as employee
   POST /api/auth/login with employee1 credentials

2. Apply for leave
   POST /api/leaves/apply (June 1-5, 2026)

3. Login as manager
   POST /api/auth/login with manager1 credentials

4. Get pending leaves
   GET /api/leaves/pending

5. Approve the leave
   POST /api/leaves/{leaveId}/approve with approverId = 2

6. View leave history
   GET /api/leaves/user/1
   Should show Status = "Approved" with ApprovedOn timestamp
```

### Scenario 2: Overlapping Leave Prevention
```
1. Employee applies for leave (June 1-5, 2026)
2. Manager approves it
3. Employee tries to apply for overlapping leave (June 3-7, 2026)
4. Should receive error: "Overlapping leave already exists."
```

### Scenario 3: Rejection with Reason
```
1. Employee applies for leave (June 1-5, 2026)
2. Manager gets pending leaves
3. Manager rejects with reason: "Budget constraints for this period"
4. Response includes RejectionReason field
5. Employee can view rejection reason in history
```

## Error Handling

All endpoints return appropriate HTTP status codes:
- **200 OK**: Successful operation
- **400 Bad Request**: Invalid input, validation failure, or business logic conflict
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Unexpected server error

## DTOs

### LoginRequestDto
```csharp
{
  "username": string,
  "password": string
}
```

### LoginResponseDto
```csharp
{
  "id": int,
  "username": string,
  "fullName": string,
  "role": string
}
```

### ApplyLeaveDto (ApplyLeaveRequest)
```csharp
{
  "userId": int,
  "startDate": DateOnly,
  "endDate": DateOnly,
  "reason": string? (nullable)
}
```

### ApproveLeaveDto
```csharp
{
  "approverId": int
}
```

### RejectLeaveDto
```csharp
{
  "approverId": int,
  "rejectionReason": string
}
```

### LeaveResponseDto
```csharp
{
  "leaveId": int,
  "employeeId": int,
  "employeeName": string,
  "startDate": DateOnly,
  "endDate": DateOnly,
  "reason": string? (nullable),
  "status": string,
  "duration": int
}
```

### LeaveHistoryResponseDto
```csharp
{
  "leaveId": int,
  "employeeId": int,
  "employeeName": string,
  "startDate": DateOnly,
  "endDate": DateOnly,
  "reason": string? (nullable),
  "status": string,
  "duration": int,
  "approvedBy": int? (nullable),
  "approvedOn": DateTime? (nullable),
  "rejectedBy": int? (nullable),
  "rejectedOn": DateTime? (nullable),
  "rejectionReason": string? (nullable)
}
```

## Running the Application

1. Build the solution:
   ```bash
   dotnet build
   ```

2. Run migrations (if needed):
   ```bash
   dotnet ef database update
   ```

3. Run the application:
   ```bash
   dotnet run
   ```

4. Navigate to Swagger UI:
   ```
   https://localhost:5001/swagger/ui
   ```

## Test Credentials

**Employee:**
- Username: `employee1`
- Password: `password`
- Name: `John Doe`
- Role: `Employee`

**Manager:**
- Username: `manager1`
- Password: `password`
- Name: `Jane Smith`
- Role: `Manager`

## Future Enhancements

1. Add JWT authentication for production
2. Implement password hashing (BCrypt)
3. Add email notifications for leave approvals/rejections
4. Add leave balance tracking
5. Add advanced filtering and search capabilities
6. Implement leave types (Sick, Casual, Paid, Unpaid)
7. Add audit trail for all changes
8. Implement role-based access control (Authorization)
