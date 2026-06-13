using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IUserService _userService;

        public AuthController(IUserService userService)
        {
            _userService = userService;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto loginDto)
        {
            var response = await _userService.LoginAsync(loginDto);
            if (response == null)
            {
                return Unauthorized(new { message = "Invalid username or password" });
            }

            if (response.Token == "EMAIL_NOT_VERIFIED")
            {
                return BadRequest(new { message = "Please verify your email first", code = "EMAIL_NOT_VERIFIED" });
            }

            return Ok(response);
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto registerDto)
        {
            var result = await _userService.RegisterAsync(registerDto);
            if (!result) return BadRequest(new { message = "Registration failed. Email might be in use." });
            return Ok(new { message = "OTP sent to your email" });
        }

        [HttpPost("verify-otp")]
        public async Task<IActionResult> VerifyOtp([FromBody] VerifyOtpDto verifyOtpDto)
        {
            var result = await _userService.VerifyOtpAsync(verifyOtpDto);
            if (!result) return BadRequest(new { message = "Invalid or expired OTP" });
            return Ok(new { message = "Email verified successfully" });
        }

        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordDto forgotPasswordDto)
        {
            var result = await _userService.ForgotPasswordAsync(forgotPasswordDto);
            if (!result) return BadRequest(new { message = "Email not found" });
            return Ok(new { message = "Password reset code sent to your email" });
        }

        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto resetPasswordDto)
        {
            var result = await _userService.ResetPasswordAsync(resetPasswordDto);
            if (!result) return BadRequest(new { message = "Invalid or expired reset code" });
            return Ok(new { message = "Password reset successfully" });
        }
    }
}
