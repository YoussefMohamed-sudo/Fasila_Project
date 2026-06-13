using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CartController : ControllerBase
    {
        private readonly ICartService _cartService;

        public CartController(ICartService cartService)
        {
            _cartService = cartService;
        }

        /// <summary>Get the full cart for a user</summary>
        [HttpGet]
        public async Task<ActionResult<CartSummaryDto>> GetCart([FromQuery] int userId)
        {
            if (userId <= 0) return BadRequest("Valid userId is required.");
            var cart = await _cartService.GetCartAsync(userId);
            return Ok(cart);
        }

        /// <summary>Add item to cart (or increase quantity if already exists)</summary>
        [HttpPost]
        public async Task<ActionResult<CartItemDto>> AddToCart([FromBody] AddToCartDto dto)
        {
            if (dto.UserId <= 0 || dto.ProductId <= 0)
                return BadRequest("Valid userId and productId are required.");

            var item = await _cartService.AddToCartAsync(dto);
            if (item == null) return NotFound($"Product with ID {dto.ProductId} not found.");
            return Ok(item);
        }

        /// <summary>Increment item quantity by 1</summary>
        [HttpPut("{id}/increment")]
        public async Task<ActionResult<CartItemDto>> Increment(int id)
        {
            var item = await _cartService.IncrementAsync(id);
            if (item == null) return NotFound("Cart item not found.");
            return Ok(item);
        }

        /// <summary>Set item quantity to a specific value (removes item if quantity is 0)</summary>
        [HttpPut("{id}/quantity")]
        public async Task<IActionResult> UpdateQuantity(int id, [FromBody] UpdateCartQuantityDto dto)
        {
            if (dto.Quantity < 0) return BadRequest("Quantity cannot be negative.");
            var item = await _cartService.UpdateQuantityAsync(id, dto.Quantity);
            return Ok(new { removed = item == null, item });
        }

        /// <summary>Decrement item quantity by 1 (removes item if quantity reaches 0)</summary>
        [HttpPut("{id}/decrement")]
        public async Task<IActionResult> Decrement(int id)
        {
            var item = await _cartService.DecrementAsync(id);
            // item == null means it was removed (quantity reached 0)
            return Ok(new { removed = item == null, item = item });
        }

        /// <summary>Remove a specific item from cart</summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> RemoveItem(int id)
        {
            var result = await _cartService.RemoveItemAsync(id);
            if (!result) return NotFound("Cart item not found.");
            return NoContent();
        }

        /// <summary>Clear all items from user's cart</summary>
        [HttpDelete("clear")]
        public async Task<IActionResult> ClearCart([FromQuery] int userId)
        {
            if (userId <= 0) return BadRequest("Valid userId is required.");
            await _cartService.ClearCartAsync(userId);
            return NoContent();
        }
    }
}
