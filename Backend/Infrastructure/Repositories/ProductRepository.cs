using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities;
using Domain.Interface;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Domain.Models;
namespace Infrastructure.Repositories
{
    public class ProductRepository : IProductRepository
    {
        private readonly ApplicationDbContext _context;
        private readonly Microsoft.Extensions.Caching.Memory.IMemoryCache _cache;
        private const string ProductsCacheKey = "products_summary_";

        public ProductRepository(ApplicationDbContext context, Microsoft.Extensions.Caching.Memory.IMemoryCache cache)
        {
            _context = context;
            _cache = cache;
        }

        public async Task<Product?> GetByIdAsync(int id)
        {
            return await _context.Products
                .Include(p => p.Category)
                .Include(p => p.ProductImages)
                .Include(p => p.ProductSpecifications)
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.Id == id);
        }

        public async Task<Product?> GetBySlugAsync(string slug)
        {
            return await _context.Products
                .Include(p => p.Category)
                .Include(p => p.ProductImages)
                .Include(p => p.ProductSpecifications)
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.Slug == slug);
        }
        public async Task<Product?> SearchAsync(string query)
        {
            return await _context.Products
                .Include(p => p.Category)
                .Include(p => p.ProductImages)
                .Include(p => p.ProductSpecifications)
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.NameEn.Contains(query) || p.NameAr.Contains(query));
        }
        public async Task<(IEnumerable<Product> Items, int TotalCount)> GetAllAsync(int page, int pageSize)
        {
            // Fallback for full entities if needed, but we prefer GetProductSummariesAsync
             var totalCount = await _context.Products.CountAsync();

            var items = await _context.Products
                .AsNoTracking()
                .Include(p => p.Category)
                .Include(p => p.ProductImages)
                .OrderByDescending(p => p.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return (items, totalCount);
        }

        public async Task<(IEnumerable<ProductSummary> Items, int TotalCount)> GetProductSummariesAsync(int page, int pageSize)
        {
            var cacheKey = $"{ProductsCacheKey}{page}_{pageSize}";
            
            if (_cache.TryGetValue(cacheKey, out (IEnumerable<Domain.Models.ProductSummary> Items, int TotalCount) cachedResult))
            {
                return cachedResult;
            }

            var totalCount = await _context.Products.CountAsync();

            var items = await _context.Products
                .AsNoTracking()
                .OrderByDescending(p => p.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(p => new Domain.Models.ProductSummary
                {
                    Id = p.Id,
                    NameAr = p.NameAr,
                    NameEn = p.NameEn,
                    Slug = p.Slug,
                    ImageUrl = p.ProductImages
                        .Where(i => i.IsPrimary)
                        .Select(i => i.ImageUrl)
                        .FirstOrDefault() ?? p.ImageUrl ?? string.Empty,
                    CategoryId = p.CategoryId,
                    CategoryNameAr = p.Category != null ? p.Category.NameAr : string.Empty,
                    CategoryNameEn = p.Category != null ? p.Category.NameEn : string.Empty,
                    IsActive = p.IsActive,
                    IsFeatured = p.IsFeatured,
                    Price = p.Price,
                    StockQuantity = p.StockQuantity,
                    CreatedAt = p.CreatedAt
                })
                .ToListAsync();

            var result = (items.AsEnumerable(), totalCount);
            
            var cacheOptions = new MemoryCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromHours(1)
            };
                
            _cache.Set(cacheKey, result, cacheOptions);

            return result;
        }

        public async Task<IEnumerable<ProductSummary>> GetLatestProductSummariesAsync(int count)
        {
            return await _context.Products
                .AsNoTracking()
                .Where(p => p.IsActive)
                .OrderByDescending(p => p.CreatedAt)
                .Take(count)
                .Select(p => new Domain.Models.ProductSummary
                {
                    Id = p.Id,
                    NameAr = p.NameAr,
                    NameEn = p.NameEn,
                    Slug = p.Slug,
                    ImageUrl = p.ProductImages
                        .Where(i => i.IsPrimary)
                        .Select(i => i.ImageUrl)
                        .FirstOrDefault() ?? p.ImageUrl ?? string.Empty,
                    CategoryId = p.CategoryId,
                    CategoryNameAr = p.Category != null ? p.Category.NameAr : string.Empty,
                    CategoryNameEn = p.Category != null ? p.Category.NameEn : string.Empty,
                    IsActive = p.IsActive,
                    IsFeatured = p.IsFeatured,
                    Price = p.Price,
                    StockQuantity = p.StockQuantity,
                    CreatedAt = p.CreatedAt
                })
                .ToListAsync();
        }

        public async Task<Product> AddAsync(Product product)
        {
            await _context.Products.AddAsync(product);
            await _context.SaveChangesAsync();
            InvalidateCache();
            return product;
        }

        public async Task<Product> UpdateAsync(Product product)
        {
            _context.Products.Update(product);
            await _context.SaveChangesAsync();
            InvalidateCache();
            return product;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null)
                return false;

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();
            InvalidateCache();
            return true;
        }

        private void InvalidateCache()
        {
            // Clear common page sizes and first several pages
            var pageSizes = new[] { 10, 20, 50 };
            for (int p = 1; p <= 20; p++)
            {
                foreach (var size in pageSizes)
                {
                    _cache.Remove($"{ProductsCacheKey}{p}_{size}");
                }
            }
        }
    }
} 