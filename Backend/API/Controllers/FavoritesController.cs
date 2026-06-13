using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class FavoritesController : ControllerBase
    {
        private readonly IFavoriteService _favoriteService;

        public FavoritesController(IFavoriteService favoriteService)
        {
            _favoriteService = favoriteService;
        }

        /// <summary>Get all favorites for a user</summary>
        [HttpGet]
        public async Task<ActionResult<IEnumerable<FavoriteDto>>> GetFavorites([FromQuery] int userId)
        {
            if (userId <= 0) return BadRequest("Valid userId is required.");
            var favorites = await _favoriteService.GetFavoritesAsync(userId);
            return Ok(favorites);
        }

        /// <summary>Toggle favorite (add if not present, remove if present)</summary>
        [HttpPost("toggle")]
        public async Task<ActionResult<ToggleFavoriteResult>> Toggle([FromBody] ToggleFavoriteDto dto)
        {
            if (dto.UserId <= 0 || dto.ProductId <= 0)
                return BadRequest("Valid userId and productId are required.");
            var result = await _favoriteService.ToggleFavoriteAsync(dto);
            return Ok(result);
        }

        /// <summary>Check if a product is a favorite</summary>
        [HttpGet("check")]
        public async Task<ActionResult<bool>> IsFavorite([FromQuery] int userId, [FromQuery] int productId)
        {
            if (userId <= 0 || productId <= 0) return BadRequest("Valid userId and productId are required.");
            var isFav = await _favoriteService.IsFavoriteAsync(userId, productId);
            return Ok(isFav);
        }
    }
}
