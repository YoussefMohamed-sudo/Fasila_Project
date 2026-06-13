using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using System.Security.Claims;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PhotosController : ControllerBase
    {
        private readonly IPhotoService _photoService;

        public PhotosController(IPhotoService photoService)
        {
            _photoService = photoService;
        }

        [HttpPost("upload")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UploadPhoto(IFormFile file)
        {
            var result = await _photoService.UploadPhotoAsync(file);
            if (string.IsNullOrEmpty(result))
                return BadRequest("Problem uploading photo");

            return Ok(new { url = result });
        }

        [HttpPost("upload-video")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UploadVideo(IFormFile file)
        {
            var result = await _photoService.UploadVideoAsync(file);
            if (string.IsNullOrEmpty(result))
                return BadRequest("Problem uploading video");

            return Ok(new { url = result });
        }
    }
}
