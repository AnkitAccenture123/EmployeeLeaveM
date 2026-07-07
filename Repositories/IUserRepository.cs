using EmployeeLeaveM.Models;

namespace EmployeeLeaveM.Repositories
{
    public interface IUserRepository
    {
        Task<User?> GetByIdAsync(int id);
        Task<User?> GetByUsernameAsync(string username);
    }
}