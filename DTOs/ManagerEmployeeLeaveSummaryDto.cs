using EmployeeLeaveM.Models;

namespace EmployeeLeaveM.DTOs
{
    public class ManagerEmployeeLeaveSummaryDto
    {
        public int EmployeeId { get; set; }
        public string EmployeeName { get; set; } = string.Empty;

        public int TotalLeaves { get; set; }
        public int PendingLeaves { get; set; }
        public int ApprovedLeaves { get; set; }
        public int RejectedLeaves { get; set; }

        public int TotalDays { get; set; }
    }
}