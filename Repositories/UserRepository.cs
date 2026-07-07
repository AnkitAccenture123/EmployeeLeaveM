using EmployeeLeaveM.Data;
using EmployeeLeaveM.Models;
using Microsoft.EntityFrameworkCore;

namespace EmployeeLeaveM.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly AppDbContext _db;

        public UserRepository(AppDbContext db)
        {
            _db = db;
        }

        public async Task<User?> GetByIdAsync(int id)
        {
            return await _db.Users
                .Include(u => u.Role)
                .Include(u => u.Manager)
                .FirstOrDefaultAsync(u => u.Id == id);
        }

        public async Task<User?> GetByUsernameAsync(string username)
        {
            return await _db.Users
                .Include(u => u.Role)
                .Include(u => u.Manager)
                .FirstOrDefaultAsync(u => u.Username == username);
        }
    }
}