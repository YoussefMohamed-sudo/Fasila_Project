using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities;
using Domain.Interface;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace Infrastructure.Repositories
{
    public class ArticleRepository : IArticleRepository
    {
        private readonly ApplicationDbContext _context;
        private readonly IMemoryCache _cache;
        private const string ArticlesCacheKey = "articles_cache_";

        public ArticleRepository(ApplicationDbContext context, IMemoryCache cache)
        {
            _context = context;
            _cache = cache;
        }

        public async Task<Article?> GetByIdAsync(int id)
        {
            return await _context.Articles
                .Include(a => a.Category)
                .AsNoTracking()
                .FirstOrDefaultAsync(a => a.Id == id);
        }

        public async Task<Article?> GetBySlugAsync(string slug)
        {
            return await _context.Articles
                .Include(a => a.Category)
                .AsNoTracking()
                .FirstOrDefaultAsync(a => a.Slug == slug);
        }

        public async Task<IEnumerable<Article>> GetAllAsync(int? categoryId = null)
        {
            var cacheKey = $"{ArticlesCacheKey}all_{categoryId ?? 0}";
            if (_cache.TryGetValue(cacheKey, out IEnumerable<Article>? cachedArticles))
            {
                return cachedArticles!;
            }

            var query = _context.Articles.Include(a => a.Category).AsNoTracking().AsQueryable();
            if (categoryId.HasValue)
            {
                query = query.Where(a => a.CategoryId == categoryId.Value);
            }
            var items = await query.ToListAsync();

            var cacheOptions = new MemoryCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(1)
            };
            _cache.Set(cacheKey, items, cacheOptions);

            return items;
        }

        public async Task<(IEnumerable<Article> Items, int TotalCount)> GetPagedAsync(int pageNumber, int pageSize, int? categoryId = null)
        {
            var cacheKey = $"{ArticlesCacheKey}paged_{pageNumber}_{pageSize}_{categoryId ?? 0}";
            if (_cache.TryGetValue(cacheKey, out (IEnumerable<Article> Items, int TotalCount) cachedResult))
            {
                return cachedResult;
            }

            var query = _context.Articles.Include(a => a.Category).AsNoTracking().AsQueryable();
            if (categoryId.HasValue)
            {
                query = query.Where(a => a.CategoryId == categoryId.Value);
            }
            
            var totalCount = await query.CountAsync();
            var items = await query
                .OrderByDescending(a => a.PublishedDate) // Default sorting
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            var result = (items.AsEnumerable(), totalCount);
            var cacheOptions = new MemoryCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(1)
            };
            _cache.Set(cacheKey, result, cacheOptions);

            return result;
        }

        public async Task<Article> AddAsync(Article article)
        {
            await _context.Articles.AddAsync(article);
            await _context.SaveChangesAsync();
            InvalidateCache();
            return article;
        }

        public async Task<Article> UpdateAsync(Article article)
        {
            _context.Articles.Update(article);
            await _context.SaveChangesAsync();
            InvalidateCache();
            return article;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var article = await _context.Articles.FindAsync(id);
            if (article == null)
                return false;

            _context.Articles.Remove(article);
            await _context.SaveChangesAsync();
            InvalidateCache();
            return true;
        }

        private void InvalidateCache()
        {
            // Clear all list/paged results
            // We'll use a simple loop for first few pages as before, 
            // but for all_ keys we can clear the common categoryId=0
            _cache.Remove($"{ArticlesCacheKey}all_0");
            
            var pageSizes = new[] { 10, 20, 50 };
            for (int p = 1; p <= 10; p++)
            {
                foreach (var size in pageSizes)
                {
                    _cache.Remove($"{ArticlesCacheKey}paged_{p}_{size}_0");
                }
            }
        }
    }
}