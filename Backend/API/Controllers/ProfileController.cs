using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProfileController : ControllerBase
    {
        private readonly IProfileService _profileService;

        public ProfileController(IProfileService profileService)
        {
            _profileService = profileService;
        }

        /// <summary>Get user profile information</summary>
        [HttpGet("{userId}")]
        public async Task<ActionResult<UserProfileDto>> GetProfile(int userId)
        {
            var profile = await _profileService.GetProfileAsync(userId);
            if (profile == null) return NotFound("User not found.");
            return Ok(profile);
        }

        /// <summary>Update user profile (FullName, Phone, Username)</summary>
        [HttpPut("{userId}")]
        public async Task<ActionResult<UserProfileDto>> UpdateProfile(int userId, [FromBody] UpdateProfileDto dto)
        {
            var profile = await _profileService.UpdateProfileAsync(userId, dto);
            if (profile == null) return NotFound("User not found.");
            return Ok(profile);
        }

        /// <summary>Get all saved addresses for a user</summary>
        [HttpGet("{userId}/addresses")]
        public async Task<ActionResult<IEnumerable<UserAddressDto>>> GetAddresses(int userId)
        {
            var addresses = await _profileService.GetAddressesAsync(userId);
            return Ok(addresses);
        }

        /// <summary>Add a new saved address for a user</summary>
        [HttpPost("{userId}/addresses")]
        public async Task<ActionResult<UserAddressDto>> AddAddress(int userId, [FromBody] CreateAddressDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Address) || string.IsNullOrWhiteSpace(dto.City))
                return BadRequest("Address and City are required.");

            var address = await _profileService.AddAddressAsync(userId, dto);
            return CreatedAtAction(nameof(GetAddresses), new { userId }, address);
        }

        /// <summary>Delete a saved address</summary>
        [HttpDelete("{userId}/addresses/{addressId}")]
        public async Task<IActionResult> DeleteAddress(int userId, int addressId)
        {
            var result = await _profileService.DeleteAddressAsync(addressId, userId);
            if (!result) return NotFound("Address not found.");
            return NoContent();
        }
    }
}
