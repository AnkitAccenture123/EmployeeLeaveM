using EmployeeLeaveM.DTOs;
using EmployeeLeaveM.Models;

namespace EmployeeLeaveM.Services
{
    public interface ILeaveService
    {
        Task<Leave> ApplyAsync(int userId, DateOnly start, DateOnly end, string? reason);
        Task<Leave> ApproveAsync(int leaveId, int approverId);
        Task<Leave> RejectAsync(int leaveId, int approverId, string rejectionReason);

        Task<List<LeaveResponseDto>> GetPendingAsync();
        Task<List<LeaveResponseDto>> GetPendingByManagerAsync(int managerId);
        Task<List<LeaveResponseDto>> GetManagerLeavesAsync(int managerId);
        Task<List<LeaveHistoryResponseDto>> GetUserHistoryAsync(int userId);
        Task<List<Leave>> GetByUserIdAsync(int userId);

        Task<List<ManagerEmployeeLeaveSummaryDto>> GetTeamLeaveSummaryAsync(int managerId);
    }
}