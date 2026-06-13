using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ReviewsController : ControllerBase
    {
        private readonly IReviewService _reviewService;

        public ReviewsController(IReviewService reviewService)
        {
            _reviewService = reviewService;
        }

        [HttpGet("product/{productId}")]
        public async Task<ActionResult<IEnumerable<ReviewDto>>> GetReviewsByProduct(int productId)
        {
            var reviews = await _reviewService.GetReviewsByProductIdAsync(productId);
            return Ok(reviews);
        }

        [HttpGet("featured")]
        public async Task<ActionResult<IEnumerable<ReviewDto>>> GetFeaturedReviews()
        {
            var reviews = await _reviewService.GetFeaturedReviewsAsync();
            return Ok(reviews);
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ReviewDto>>> GetAllReviews()
        {
            var reviews = await _reviewService.GetAllReviewsAsync();
            return Ok(reviews);
        }

        [HttpPost]
        public async Task<ActionResult<ReviewDto>> CreateReview([FromBody] CreateReviewDto createReviewDto)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var review = await _reviewService.CreateReviewAsync(createReviewDto);
            return CreatedAtAction(nameof(GetReviewsByProduct), new { productId = review.ProductId }, review);
        }

        [HttpPut("{id}/approve")]
        public async Task<ActionResult<ReviewDto>> ApproveReview(int id)
        {
            var result = await _reviewService.UpdateReviewAsync(id, new UpdateReviewDto { IsApproved = true });
            if (result == null) return NotFound();
            return Ok(result);
        }

        [HttpPut("{id}/toggle-featured")]
        public async Task<ActionResult<ReviewDto>> ToggleFeatured(int id)
        {
            var result = await _reviewService.ToggleFeaturedAsync(id);
            if (result == null) return NotFound();
            return Ok(result);
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteReview(int id)
        {
            var result = await _reviewService.DeleteReviewAsync(id);
            if (!result) return NotFound();
            return NoContent();
        }
    }
}
