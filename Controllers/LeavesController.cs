using EmployeeLeaveM.DTOs;
using EmployeeLeaveM.Services;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeLeaveM.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LeavesController : ControllerBase
    {
        private readonly ILeaveService _service;

        public LeavesController(ILeaveService service)
        {
            _service = service;
        }

        [HttpGet("pending")]
        public async Task<IActionResult> GetPending()
        {
            var pendingLeaves = await _service.GetPendingAsync();
            return Ok(pendingLeaves);
        }

        [HttpGet("pending/{managerId:int}")]
        public async Task<IActionResult> GetPendingByManager(int managerId)
        {
            if (managerId <= 0)
                return BadRequest(new { message = "ManagerId must be greater than 0" });

            var pendingLeaves = await _service.GetPendingByManagerAsync(managerId);
            return Ok(pendingLeaves);
        }

        [HttpGet("manager/{managerId:int}")]
        public async Task<IActionResult> GetManagerLeaves(int managerId)
        {
            if (managerId <= 0)
                return BadRequest(new { message = "ManagerId must be greater than 0" });

            var leaves = await _service.GetManagerLeavesAsync(managerId);
            return Ok(leaves);
        }

        [HttpGet("manager/{managerId:int}/summary")]
        public async Task<IActionResult> GetTeamLeaveSummary(int managerId)
        {
            if (managerId <= 0)
                return BadRequest(new { message = "ManagerId must be greater than 0" });

            var summary = await _service.GetTeamLeaveSummaryAsync(managerId);
            return Ok(summary);
        }

        [HttpGet("user/{userId:int}")]
        public async Task<IActionResult> GetUserHistory(int userId)
        {
            if (userId <= 0)
                return BadRequest(new { message = "UserId must be greater than 0" });

            var history = await _service.GetUserHistoryAsync(userId);
            return Ok(history);
        }

        [HttpPost("apply")]
        public async Task<IActionResult> Apply([FromBody] ApplyLeaveRequest req)
        {
            if (req == null)
                return BadRequest(new { message = "Request body is required" });

            var leave = await _service.ApplyAsync(
                req.UserId,
                req.StartDate,
                req.EndDate,
                req.Reason);

            return Ok(new
            {
                leave.Id,
                leave.UserId,
                leave.StartDate,
                leave.EndDate,
                Status = leave.Status.ToString()
            });
        }

        [HttpPost("{id:int}/approve")]
        public async Task<IActionResult> Approve(
            int id,
            [FromBody] ApproveLeaveDto dto)
        {
            if (dto == null)
                return BadRequest(new { message = "Request body is required" });

            var leave = await _service.ApproveAsync(
                id,
                dto.ApproverId);

            return Ok(new
            {
                leave.Id,
                Status = leave.Status.ToString(),
                leave.ApprovedBy,
                leave.ApprovedOn
            });
        }

        [HttpPost("{id:int}/reject")]
        public async Task<IActionResult> Reject(
            int id,
            [FromBody] RejectLeaveDto dto)
        {
            if (dto == null)
                return BadRequest(new { message = "Request body is required" });

            var leave = await _service.RejectAsync(
                id,
                dto.ApproverId,
                dto.RejectionReason);

            return Ok(new
            {
                leave.Id,
                Status = leave.Status.ToString(),
                leave.RejectedBy,
                leave.RejectedOn,
                leave.RejectionReason
            });
        }
    }
}