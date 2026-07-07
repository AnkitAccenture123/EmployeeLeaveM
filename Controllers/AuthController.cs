using EmployeeLeaveM.DTOs;
using EmployeeLeaveM.Services;
using Microsoft.AspNetCore.Mvc;

namespace EmployeeLeaveM.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IUserService _userService;

        public AuthController(IUserService userService)
        {
            _userService = userService;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest req)
        {

            if (string.IsNullOrWhiteSpace(req.Username) ||
                string.IsNullOrWhiteSpace(req.Password))
            {
                return BadRequest(new { message = "Username and Password are required" });
            }

            var user = await _userService.AuthenticateAsync(
                req.Username.Trim(),
                req.Password);

            if (user == null)
            {
                return Unauthorized(new { message = "Invalid credentials" });
            }

            var response = new LoginResponseDto
            {
                Id = user.Id,
                Username = user.Username,
                FullName = user.FullName,
                Role = user.Role?.Name ?? string.Empty
            };

            return Ok(response);
        }
    }
}