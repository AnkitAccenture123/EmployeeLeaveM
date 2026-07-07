namespace EmployeeLeaveM.DTOs
{
    public class RejectLeaveDto
    {
        public int ApproverId { get; set; }
        public string RejectionReason { get; set; } = null!;
    }
}