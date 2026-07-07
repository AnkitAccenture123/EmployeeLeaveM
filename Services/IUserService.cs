using EmployeeLeaveM.Models;

namespace EmployeeLeaveM.Services
{
    public interface IUserService
    {
        Task<User?> GetByIdAsync(int id);
        Task<User?> AuthenticateAsync(string username, string password);
    }
}