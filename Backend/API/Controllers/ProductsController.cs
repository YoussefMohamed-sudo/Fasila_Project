using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OutputCaching;
using System.Security.Claims;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly IProductService _productService;
        private readonly IOutputCacheStore _cacheStore;

        public ProductsController(IProductService productService, IOutputCacheStore cacheStore)
        {
            _productService = productService;
            _cacheStore = cacheStore;
        }

        [HttpGet]
        public async Task<ActionResult<PagedResult<ProductSummaryDto>>> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20, [FromQuery] int? userId = null)
        {
            var finalUserId = GetUserId(userId);
            var products = await _productService.GetAllAsync(page, pageSize, finalUserId);
            return Ok(products);
        }

        [HttpGet("{id:int}")]
        [OutputCache(PolicyName = "ProductsPolicy")]
        public async Task<ActionResult<ProductDto>> GetById(int id, [FromQuery] int? userId = null)
        {
            var finalUserId = GetUserId(userId);
            var product = await _productService.GetByIdAsync(id, finalUserId);
            if (product == null)
                return NotFound();

            return Ok(product);
        }
        [HttpGet("search")]
        public async Task<ActionResult<ProductDto>> Search([FromQuery] string query, [FromQuery] int? userId = null)
        {
            var finalUserId = GetUserId(userId);
            var product = await _productService.SearchAsync(query, finalUserId);
            if (product == null)
                return NotFound();

            return Ok(product);
        }

        [HttpGet("{slug}")]
        [OutputCache(PolicyName = "ProductsPolicy")]
        public async Task<ActionResult<ProductDto>> GetBySlug(string slug, [FromQuery] int? userId = null)
        {
            var finalUserId = GetUserId(userId);
            var product = await _productService.GetBySlugAsync(slug, finalUserId);
            if (product == null)
                return NotFound();

            return Ok(product);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<ProductDto>> Create(CreateProductDto createProductDto, CancellationToken ct)
        {
            var product = await _productService.CreateAsync(createProductDto);
            await _cacheStore.EvictByTagAsync("products", ct);
            return CreatedAtAction(nameof(GetById), new { id = product.Id }, product);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult<ProductDto>> Update(int id, UpdateProductDto updateProductDto, CancellationToken ct)
        {
            var product = await _productService.UpdateAsync(id, updateProductDto);
            if (product == null)
                return NotFound();

            await _cacheStore.EvictByTagAsync("products", ct);
            return Ok(product);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<ActionResult> Delete(int id, CancellationToken ct)
        {
            var result = await _productService.DeleteAsync(id);
            if (!result)
                return NotFound();

            await _cacheStore.EvictByTagAsync("products", ct);
            return NoContent();
        }

        [HttpGet("trending")]
        [OutputCache(PolicyName = "ProductsPolicy")]
        public async Task<ActionResult<IEnumerable<ProductSummaryDto>>> GetTrending([FromQuery] int? userId = null)
        {
            // Top 8 featured & active products, most recently added first
            var finalUserId = GetUserId(userId);
            var products = await _productService.GetAllAsync(1, 100, finalUserId);
            var trending = products.Items
                .Where(p => p.IsActive && p.IsFeatured)
                .OrderByDescending(p => p.CreatedAt)
                .Take(8);
            return Ok(trending);
        }

        [HttpGet("new-arrivals")]
        [OutputCache(PolicyName = "ProductsPolicy")]
        public async Task<ActionResult<IEnumerable<ProductSummaryDto>>> GetNewArrivals([FromQuery] int? userId = null)
        {
            // Top 8 most recently added active products
            var finalUserId = GetUserId(userId);
            var products = await _productService.GetLatestProductsAsync(8, finalUserId);
            return Ok(products);
        }

        [HttpGet("latest")]
        [OutputCache(PolicyName = "ProductsPolicy")]
        public async Task<ActionResult<IEnumerable<ProductSummaryDto>>> GetLatest([FromQuery] int count = 5, [FromQuery] int? userId = null)
        {
            var finalUserId = GetUserId(userId);
            var products = await _productService.GetLatestProductsAsync(count, finalUserId);
            return Ok(products);
        }
 
        private int? GetUserId(int? queryUserId = null)
        {
            if (queryUserId.HasValue && queryUserId.Value > 0)
                return queryUserId.Value;

            var claim = User?.FindFirst(ClaimTypes.NameIdentifier);
            return claim != null && int.TryParse(claim.Value, out int id) ? id : null;
        }
    }
}