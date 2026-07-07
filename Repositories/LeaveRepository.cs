using EmployeeLeaveM.Data;
using EmployeeLeaveM.DTOs;
using EmployeeLeaveM.Models;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

namespace EmployeeLeaveM.Repositories
{
    public class LeaveRepository : ILeaveRepository
    {
        private readonly AppDbContext _db;
        private static readonly SemaphoreSlim _writeLock = new SemaphoreSlim(1, 1);

        public LeaveRepository(AppDbContext db)
        {
            _db = db;
        }

        public async Task AddAsync(Leave leave)
        {
            if (leave == null)
                throw new ArgumentNullException(nameof(leave));

            if (leave.UserId <= 0)
                throw new Exception("Invalid UserId.");

            leave.Reason = leave.Reason?.Trim() ?? string.Empty;

            await _writeLock.WaitAsync();
            try
            {
                await ExecuteWithRetryAsync(async () =>
                {
                    await using var tx = await _db.Database.BeginTransactionAsync();

                    _db.Leaves.Add(leave);
                    await _db.SaveChangesAsync();

                    await tx.CommitAsync();
                });
            }
            finally
            {
                _writeLock.Release();
            }
        }

        public async Task<Leave?> GetByIdAsync(int id)
        {
            return await _db.Leaves
                .AsNoTracking()
                .FirstOrDefaultAsync(l => l.Id == id);
        }

        public async Task<List<Leave>> GetByUserIdAsync(int userId)
        {
            return await _db.Leaves
                .AsNoTracking()
                .Where(l => l.UserId == userId)
                .OrderByDescending(l => l.StartDate)
                .ToListAsync();
        }

        public async Task UpdateAsync(Leave leave)
        {
            if (leave == null)
                throw new ArgumentNullException(nameof(leave));

            await _writeLock.WaitAsync();
            try
            {
                await ExecuteWithRetryAsync(async () =>
                {
                    await using var tx = await _db.Database.BeginTransactionAsync();

                    _db.Leaves.Update(leave);
                    await _db.SaveChangesAsync();

                    await tx.CommitAsync();
                });
            }
            finally
            {
                _writeLock.Release();
            }
        }

        public async Task<bool> AnyOverlapAsync(
            int userId,
            DateOnly start,
            DateOnly end,
            int? excludeLeaveId = null)
        {
            return await _db.Leaves.AnyAsync(l =>
                l.UserId == userId &&
                !(end < l.StartDate || start > l.EndDate) &&
                l.Status != LeaveStatus.Rejected &&
                (excludeLeaveId == null || l.Id != excludeLeaveId));
        }

        public async Task<bool> AnyOverlapWithApprovedAsync(
            int userId,
            DateOnly start,
            DateOnly end,
            int? excludeLeaveId = null)
        {
            return await _db.Leaves.AnyAsync(l =>
                l.UserId == userId &&
                !(end < l.StartDate || start > l.EndDate) &&
                l.Status == LeaveStatus.Approved &&
                (excludeLeaveId == null || l.Id != excludeLeaveId));
        }

        public async Task<List<LeaveResponseDto>> GetPendingAsync()
        {
            return await _db.Leaves
                .AsNoTracking()
                .Where(l => l.Status == LeaveStatus.Pending)
                .Join(
                    _db.Users.AsNoTracking(),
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
                    })
                .OrderByDescending(x => x.StartDate)
                .ToListAsync();
        }

        public async Task<List<LeaveResponseDto>> GetPendingByManagerAsync(int managerId)
        {
            return await _db.Leaves
                .AsNoTracking()
                .Where(l => l.Status == LeaveStatus.Pending)
                .Join(
                    _db.Users.AsNoTracking(),
                    leave => leave.UserId,
                    user => user.Id,
                    (leave, user) => new { leave, user })
                .Where(x => x.user.ManagerId == managerId)
                .Select(x => new LeaveResponseDto
                {
                    LeaveId = x.leave.Id,
                    EmployeeId = x.leave.UserId,
                    EmployeeName = x.user.FullName,
                    StartDate = x.leave.StartDate,
                    EndDate = x.leave.EndDate,
                    Reason = x.leave.Reason,
                    Status = x.leave.Status.ToString(),
                    Duration = x.leave.Duration
                })
                .OrderByDescending(x => x.StartDate)
                .ToListAsync();
        }

        public async Task<List<LeaveResponseDto>> GetManagerLeavesAsync(int managerId)
        {
            return await _db.Leaves
                .AsNoTracking()
                .Join(
                    _db.Users.AsNoTracking(),
                    leave => leave.UserId,
                    user => user.Id,
                    (leave, user) => new { leave, user })
                .Where(x => x.user.ManagerId == managerId)
                .Select(x => new LeaveResponseDto
                {
                    LeaveId = x.leave.Id,
                    EmployeeId = x.leave.UserId,
                    EmployeeName = x.user.FullName,
                    StartDate = x.leave.StartDate,
                    EndDate = x.leave.EndDate,
                    Reason = x.leave.Reason,
                    Status = x.leave.Status.ToString(),
                    Duration = x.leave.Duration,

                    ApprovedBy = x.leave.ApprovedBy,
                    ApprovedOn = x.leave.ApprovedOn,

                    RejectedBy = x.leave.RejectedBy,
                    RejectedOn = x.leave.RejectedOn,
                    RejectionReason = x.leave.RejectionReason
                })
                .OrderByDescending(x => x.StartDate)
                .ToListAsync();
        }

        public async Task<List<LeaveHistoryResponseDto>> GetUserHistoryAsync(int userId)
        {
            return await _db.Leaves
                .AsNoTracking()
                .Where(l => l.UserId == userId)
                .Join(
                    _db.Users.AsNoTracking(),
                    leave => leave.UserId,
                    user => user.Id,
                    (leave, user) => new LeaveHistoryResponseDto
                    {
                        LeaveId = leave.Id,
                        EmployeeId = leave.UserId,
                        EmployeeName = user.FullName,
                        StartDate = leave.StartDate,
                        EndDate = leave.EndDate,
                        Reason = leave.Reason,
                        Status = leave.Status.ToString(),
                        Duration = leave.Duration,
                        ApprovedBy = leave.ApprovedBy,
                        ApprovedOn = leave.ApprovedOn,
                        RejectedBy = leave.RejectedBy,
                        RejectedOn = leave.RejectedOn,
                        RejectionReason = leave.RejectionReason
                    })
                .OrderByDescending(x => x.StartDate)
                .ToListAsync();
        }

        public async Task<List<ManagerEmployeeLeaveSummaryDto>> GetTeamLeaveSummaryAsync(int managerId)
        {
            var teamLeaves = await _db.Leaves
                .AsNoTracking()
                .Join(
                    _db.Users.AsNoTracking(),
                    leave => leave.UserId,
                    user => user.Id,
                    (leave, user) => new
                    {
                        EmployeeId = user.Id,
                        EmployeeName = user.FullName,
                        leave.Status,
                        leave.StartDate,
                        leave.EndDate
                    })
                .Where(x => x.EmployeeId != managerId && _db.Users.Any(u => u.Id == x.EmployeeId && u.ManagerId == managerId))
                .ToListAsync();

            var summary = teamLeaves
                .GroupBy(x => new { x.EmployeeId, x.EmployeeName })
                .Select(g => new ManagerEmployeeLeaveSummaryDto
                {
                    EmployeeId = g.Key.EmployeeId,
                    EmployeeName = g.Key.EmployeeName,
                    TotalLeaves = g.Count(),
                    PendingLeaves = g.Count(x => x.Status == LeaveStatus.Pending),
                    ApprovedLeaves = g.Count(x => x.Status == LeaveStatus.Approved),
                    RejectedLeaves = g.Count(x => x.Status == LeaveStatus.Rejected),
                    TotalDays = g.Sum(x => (x.EndDate.DayNumber - x.StartDate.DayNumber + 1))
                })
                .OrderBy(x => x.EmployeeName)
                .ToList();

            return summary;
        }

        private async Task ExecuteWithRetryAsync(Func<Task> action)
        {
            const int maxRetries = 3;

            for (int attempt = 1; attempt <= maxRetries; attempt++)
            {
                try
                {
                    await action();
                    return;
                }
                catch (DbUpdateException ex) when (IsDatabaseLocked(ex) && attempt < maxRetries)
                {
                    await Task.Delay(150 * attempt);
                }
            }
        }

        private static bool IsDatabaseLocked(DbUpdateException ex)
        {
            if (ex.InnerException is SqliteException sqliteEx)
                return sqliteEx.SqliteErrorCode == 5;

            return ex.InnerException?.Message?.Contains("database is locked", StringComparison.OrdinalIgnoreCase) == true
                   || ex.Message.Contains("database is locked", StringComparison.OrdinalIgnoreCase);
        }
    }
}