using System.Collections.Generic;

namespace EmployeeLeaveM.Models
{
    public class User
    {
        public int Id { get; set; }

        public string Username { get; set; } = string.Empty;

        public string Password { get; set; } = string.Empty;

        public string FullName { get; set; } = string.Empty;

        public int RoleId { get; set; }
        public Role Role { get; set; } = null!;

        public int? ManagerId { get; set; }
        public User? Manager { get; set; }

        public ICollection<User> Employees { get; set; } = new List<User>();
    }
}