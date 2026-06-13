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
    [Route("api/[controller]")]
    [ApiController]
    public class CategoriesController : ControllerBase
    {
        private readonly ICategoryService _categoryService;
        private readonly IOutputCacheStore _cacheStore;

        public CategoriesController(ICategoryService categoryService, IOutputCacheStore cacheStore)
        {
            _categoryService = categoryService;
            _cacheStore = cacheStore;
        }

        [HttpGet]
        [OutputCache(PolicyName = "CategoriesPolicy")]
        public async Task<IActionResult> GetAll()
        {
            var categories = await _categoryService.GetAllCategoriesAsync(0);
            return Ok(categories);
        }

        [HttpGet("{id}")]
        [OutputCache(PolicyName = "CategoriesPolicy")]
        public async Task<IActionResult> GetById(int id)
        {
            var category = await _categoryService.GetCategoryByIdAsync(id);
            if (category == null) return NotFound();
            return Ok(category);
        }

        [HttpGet("{id}/products")]
        public async Task<ActionResult<CategoryWithProductsDto>> GetWithProducts(int id)
        {
            var result = await _categoryService.GetCategoryWithProductsAsync(id);
            if (result == null) return NotFound();
            return Ok(result);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create(CreateCategoryDto categoryDto, CancellationToken ct)
        {
            var createdCategory = await _categoryService.CreateCategoryAsync(categoryDto);
            await _cacheStore.EvictByTagAsync("categories", ct);
            return CreatedAtAction(nameof(GetById), new { id = createdCategory.Id }, createdCategory);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, UpdateCategoryDto categoryDto, CancellationToken ct)
        {
            var updatedCategory = await _categoryService.UpdateCategoryAsync(id, categoryDto);
            if (updatedCategory == null) return NotFound();

            await _cacheStore.EvictByTagAsync("categories", ct);
            return Ok(updatedCategory);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id, CancellationToken ct)
        {
            var result = await _categoryService.DeleteCategoryAsync(id);
            if (!result) return NotFound();

            await _cacheStore.EvictByTagAsync("categories", ct);
            return NoContent();
        }
    }
}
