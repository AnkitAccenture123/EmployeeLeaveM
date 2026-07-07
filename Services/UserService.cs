using EmployeeLeaveM.Models;
using EmployeeLeaveM.Repositories;

namespace EmployeeLeaveM.Services
{
    public class UserService : IUserService
    {
        private readonly IUserRepository _userRepo;

        public UserService(IUserRepository userRepo)
        {
            _userRepo = userRepo;
        }

        public async Task<User?> GetByIdAsync(int id)
        {
            return await _userRepo.GetByIdAsync(id);
        }

        public async Task<User?> AuthenticateAsync(string username, string password)
        {
            if (string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(password))
                return null;

            var user = await _userRepo.GetByUsernameAsync(username.Trim());

            if (user == null)
                return null;

            // Plain text password check
            if (user.Password != password)
                return null;

            return user;
        }
    }
}