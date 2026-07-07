using System.ComponentModel.DataAnnotations.Schema;
namespace EmployeeLeaveM.Models
{
    public enum LeaveStatus
    {
        Pending,
        Approved,
        Rejected
    }
    public class Leave
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public DateOnly StartDate { get; set; }
        public DateOnly EndDate { get; set; }
        public LeaveStatus Status { get; set; } = LeaveStatus.Pending;
        public string Reason { get; set; } = string.Empty;
        public int? ApprovedBy { get; set; }
        public DateTime? ApprovedOn { get; set; }
        public int? RejectedBy { get; set; }
        public DateTime? RejectedOn { get; set; }
        public string? RejectionReason { get; set; }
        [NotMapped]
        public int Duration => EndDate.DayNumber - StartDate.DayNumber + 1;
    }
}