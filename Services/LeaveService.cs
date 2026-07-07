using EmployeeLeaveM.DTOs;
using EmployeeLeaveM.Models;
using EmployeeLeaveM.Repositories;

namespace EmployeeLeaveM.Services
{
    public class LeaveService : ILeaveService
    {
        private readonly ILeaveRepository _repo;
        private readonly IUserRepository _userRepo;

        public LeaveService(ILeaveRepository repo, IUserRepository userRepo)
        {
            _repo = repo;
            _userRepo = userRepo;
        }

        public async Task<Leave> ApplyAsync(
            int userId,
            DateOnly start,
            DateOnly end,
            string? reason)
        {
            if (userId <= 0)
                throw new ArgumentException("User ID must be greater than 0");

            if (end < start)
                throw new ArgumentException("EndDate must be greater than or equal to StartDate");

            var leaveDays = end.DayNumber - start.DayNumber + 1;

            if (leaveDays > 20)
                throw new InvalidOperationException("Maximum 20 leave days are allowed per request.");

            var user = await _userRepo.GetByIdAsync(userId)
                ?? throw new KeyNotFoundException("User not found");

            if (!IsEmployee(user))
                throw new InvalidOperationException("Only employees can apply for leave");

            reason = reason?.Trim() ?? string.Empty;

            var overlap = await _repo.AnyOverlapAsync(userId, start, end);

            if (overlap)
                throw new InvalidOperationException("Overlapping leave already exists.");

            var leave = new Leave
            {
                UserId = userId,
                StartDate = start,
                EndDate = end,
                Reason = reason,
                Status = LeaveStatus.Pending
            };

            await _repo.AddAsync(leave);

            return leave;
        }

        public async Task<Leave> ApproveAsync(int leaveId, int approverId)
        {
            if (leaveId <= 0)
                throw new ArgumentException("Leave ID must be greater than 0");

            if (approverId <= 0)
                throw new ArgumentException("Approver ID must be greater than 0");

            var leave = await _repo.GetByIdAsync(leaveId)
                ?? throw new KeyNotFoundException("Leave not found");

            if (leave.Status == LeaveStatus.Approved)
                throw new InvalidOperationException("Leave already approved");

            if (leave.Status == LeaveStatus.Rejected)
                throw new InvalidOperationException("Cannot approve a rejected leave");

            var approver = await _userRepo.GetByIdAsync(approverId)
                ?? throw new KeyNotFoundException("Approver not found");

            if (!IsManager(approver))
                throw new InvalidOperationException("Approver is not a manager");

            var employee = await _userRepo.GetByIdAsync(leave.UserId)
                ?? throw new KeyNotFoundException("Employee not found");

            if (employee.ManagerId != approverId)
                throw new InvalidOperationException(
                    "This manager cannot approve this employee's leave");

            var overlapApproved = await _repo.AnyOverlapWithApprovedAsync(
                leave.UserId,
                leave.StartDate,
                leave.EndDate,
                leaveId);

            if (overlapApproved)
                throw new InvalidOperationException(
                    "Approving would overlap with another approved leave");

            leave.Status = LeaveStatus.Approved;
            leave.ApprovedBy = approverId;
            leave.ApprovedOn = DateTime.UtcNow;
            leave.RejectedBy = null;
            leave.RejectedOn = null;
            leave.RejectionReason = null;

            await _repo.UpdateAsync(leave);

            return leave;
        }

        public async Task<Leave> RejectAsync(
            int leaveId,
            int approverId,
            string rejectionReason)
        {
            if (leaveId <= 0)
                throw new ArgumentException("Leave ID must be greater than 0");

            if (approverId <= 0)
                throw new ArgumentException("Approver ID must be greater than 0");

            if (string.IsNullOrWhiteSpace(rejectionReason))
                throw new ArgumentException("Rejection reason is required");

            var leave = await _repo.GetByIdAsync(leaveId)
                ?? throw new KeyNotFoundException("Leave not found");

            if (leave.Status == LeaveStatus.Rejected)
                throw new InvalidOperationException("Leave already rejected");

            if (leave.Status == LeaveStatus.Approved)
                throw new InvalidOperationException("Cannot reject an approved leave");

            var approver = await _userRepo.GetByIdAsync(approverId)
                ?? throw new KeyNotFoundException("Approver not found");

            if (!IsManager(approver))
                throw new InvalidOperationException("Approver is not a manager");

            var employee = await _userRepo.GetByIdAsync(leave.UserId)
                ?? throw new KeyNotFoundException("Employee not found");

            if (employee.ManagerId != approverId)
                throw new InvalidOperationException(
                    "This manager cannot reject this employee's leave");

            leave.Status = LeaveStatus.Rejected;
            leave.RejectedBy = approverId;
            leave.RejectedOn = DateTime.UtcNow;
            leave.RejectionReason = rejectionReason.Trim();
            leave.ApprovedBy = null;
            leave.ApprovedOn = null;

            await _repo.UpdateAsync(leave);

            return leave;
        }

        public async Task<List<Leave>> GetByUserIdAsync(int userId)
        {
            if (userId <= 0)
                throw new ArgumentException("User ID must be greater than 0");

            return await _repo.GetByUserIdAsync(userId);
        }

        public async Task<List<LeaveResponseDto>> GetPendingAsync()
        {
            return await _repo.GetPendingAsync();
        }

        public async Task<List<LeaveResponseDto>> GetPendingByManagerAsync(int managerId)
        {
            if (managerId <= 0)
                throw new ArgumentException("Manager ID must be greater than 0");

            var manager = await _userRepo.GetByIdAsync(managerId)
                ?? throw new KeyNotFoundException("Manager not found");

            if (!IsManager(manager))
                throw new InvalidOperationException("User is not a manager");

            return await _repo.GetPendingByManagerAsync(managerId);
        }

        public async Task<List<LeaveResponseDto>> GetManagerLeavesAsync(int managerId)
        {
            if (managerId <= 0)
                throw new ArgumentException("Manager ID must be greater than 0");

            var manager = await _userRepo.GetByIdAsync(managerId)
                ?? throw new KeyNotFoundException("Manager not found");

            if (!IsManager(manager))
                throw new InvalidOperationException("User is not a manager");

            return await _repo.GetManagerLeavesAsync(managerId);
        }

        public async Task<List<LeaveHistoryResponseDto>> GetUserHistoryAsync(int userId)
        {
            if (userId <= 0)
                throw new ArgumentException("User ID must be greater than 0");

            return await _repo.GetUserHistoryAsync(userId);
        }

        public async Task<List<ManagerEmployeeLeaveSummaryDto>> GetTeamLeaveSummaryAsync(
            int managerId)
        {
            if (managerId <= 0)
                throw new ArgumentException("Manager ID must be greater than 0");

            var manager = await _userRepo.GetByIdAsync(managerId)
                ?? throw new KeyNotFoundException("Manager not found");

            if (!IsManager(manager))
                throw new InvalidOperationException("User is not a manager");

            return await _repo.GetTeamLeaveSummaryAsync(managerId);
        }

        private static bool IsManager(User user)
        {
            return user.Role != null &&
                   string.Equals(
                       user.Role.Name,
                       "Manager",
                       StringComparison.OrdinalIgnoreCase);
        }

        private static bool IsEmployee(User user)
        {
            return user.Role != null &&
                   string.Equals(
                       user.Role.Name,
                       "Employee",
                       StringComparison.OrdinalIgnoreCase);
        }
    }
}