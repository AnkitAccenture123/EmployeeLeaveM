using EmployeeLeaveM.DTOs;
using EmployeeLeaveM.Models;

namespace EmployeeLeaveM.Repositories
{
    public interface ILeaveRepository
    {
        Task AddAsync(Leave leave);
        Task<Leave?> GetByIdAsync(int id);
        Task<List<Leave>> GetByUserIdAsync(int userId);
        Task UpdateAsync(Leave leave);

        Task<bool> AnyOverlapAsync(
            int userId,
            DateOnly start,
            DateOnly end,
            int? excludeLeaveId = null);

        Task<bool> AnyOverlapWithApprovedAsync(
            int userId,
            DateOnly start,
            DateOnly end,
            int? excludeLeaveId = null);

        Task<List<LeaveResponseDto>> GetPendingAsync();
        Task<List<LeaveResponseDto>> GetPendingByManagerAsync(int managerId);
        Task<List<LeaveResponseDto>> GetManagerLeavesAsync(int managerId);
        Task<List<LeaveHistoryResponseDto>> GetUserHistoryAsync(int userId);

        Task<List<ManagerEmployeeLeaveSummaryDto>> GetTeamLeaveSummaryAsync(int managerId);
    }
}