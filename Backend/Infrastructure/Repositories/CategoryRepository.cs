using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Domain.Entities;
using Domain.Interface;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace Infrastructure.Repositories
{
    public class CategoryRepository : GenericRepository<Category>, ICategoryRepository
    {
        private readonly IMemoryCache _cache;
        private const string CategoriesCacheKey = "categories_cache_";

        public CategoryRepository(ApplicationDbContext context, IMemoryCache cache) : base(context)
        {
            _cache = cache;
        }

        public async Task<IEnumerable<Category>> GetAllAsync(Domain.Enums.CategoryType? type = null)
        {
            var cacheKey = $"{CategoriesCacheKey}all_{type?.ToString() ?? "none"}";
            if (_cache.TryGetValue(cacheKey, out IEnumerable<Category>? cachedCategories))
            {
                return cachedCategories!;
            }

            var query = _context.Categories
                .AsNoTracking()
                .Include(c => c.SubCategories)
                .AsQueryable();

            if (type.HasValue)
            {
                query = query.Where(c => c.Type == type.Value);
            }

            var items = await query.ToListAsync();

            var cacheOptions = new MemoryCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(1)
            };
            _cache.Set(cacheKey, items, cacheOptions);
            return items;
        }

        public async Task<Category?> GetWithProductsAsync(int id)
        {
            return await _context.Categories
                .AsNoTracking()
                .Include(c => c.Products)
                .ThenInclude(p => p.Reviews) // Needed for ProductSummaryDto if it uses rating
                .Include(c => c.SubCategories)
                .FirstOrDefaultAsync(c => c.Id == id);
        }

        public override async Task<Category> AddAsync(Category entity)
        {
            var result = await base.AddAsync(entity);
            InvalidateCache();
            return result;
        }

        public override async Task<Category> UpdateAsync(Category entity)
        {
            var result = await base.UpdateAsync(entity);
            InvalidateCache();
            return result;
        }

        public override async Task<bool> DeleteAsync(int id)
        {
            var result = await base.DeleteAsync(id);
            if (result) InvalidateCache();
            return result;
        }

        private void InvalidateCache()
        {
            // Simple invalidation: clear main keys
            _cache.Remove($"{CategoriesCacheKey}all_none");
            _cache.Remove($"{CategoriesCacheKey}all_Product");
            _cache.Remove($"{CategoriesCacheKey}all_Article");
            _cache.Remove($"{CategoriesCacheKey}all_Event");
        }
    }
}
