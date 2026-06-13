using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AdvertisementsController : ControllerBase
    {
        private readonly IAdvertisementService _advertisementService;

        public AdvertisementsController(IAdvertisementService advertisementService)
        {
            _advertisementService = advertisementService;
        }

        /// <summary>Get all active advertisements</summary>
        [HttpGet]
        public async Task<ActionResult<IEnumerable<AdvertisementDto>>> GetAll()
        {
            var ads = await _advertisementService.GetAllActiveAsync();
            return Ok(ads);
        }

        /// <summary>Create a new advertisement (admin)</summary>
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<AdvertisementDto>> Create([FromBody] CreateAdvertisementDto dto)
        {
            var ad = await _advertisementService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetAll), ad);
        }

        /// <summary>Delete an advertisement</summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _advertisementService.DeleteAsync(id);
            if (!result) return NotFound();
            return NoContent();
        }

        /// <summary>Toggle active status</summary>
        [HttpPut("{id}/toggle-active")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> ToggleActive(int id)
        {
            var result = await _advertisementService.ToggleActiveAsync(id);
            if (!result) return NotFound();
            return NoContent();
        }
    }
}
