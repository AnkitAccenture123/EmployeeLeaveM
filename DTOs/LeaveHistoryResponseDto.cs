namespace EmployeeLeaveM.DTOs
{
    public class LeaveHistoryResponseDto
{
public int LeaveId { get; set; }
    public int EmployeeId { get; set; }
    public string EmployeeName { get; set; } = null!;
    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public string? Reason { get; set; }
    public string Status { get; set; } = null!;
    public int Duration { get; set; }
    public int? ApprovedBy { get; set; }
    public DateTime? ApprovedOn { get; set; }
    public int? RejectedBy { get; set; }
    public DateTime? RejectedOn { get; set; }
    public string? RejectionReason { get; set; }
}
}
