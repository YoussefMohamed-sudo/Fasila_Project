using System.Collections.Generic;
using System.Threading.Tasks;
using Domain.Entities;
using Domain.Interface;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace Infrastructure.Repositories
{
    public class EventRepository : GenericRepository<Event>, IEventRepository
    {
        private readonly IMemoryCache _cache;
        private const string EventsCacheKey = "events_cache_";

        public EventRepository(ApplicationDbContext context, IMemoryCache cache) : base(context)
        {
            _cache = cache;
        }

        public override async Task<Event?> GetByIdAsync(int id)
        {
            var cacheKey = $"{EventsCacheKey}id_{id}";
            if (_cache.TryGetValue(cacheKey, out Event? cachedEvent))
            {
                return cachedEvent;
            }

            var item = await _context.Events
                .Include(e => e.EventMedia)
                .AsNoTracking()
                .FirstOrDefaultAsync(e => e.Id == id);

            if (item != null)
            {
                _cache.Set(cacheKey, item, TimeSpan.FromHours(1));
            }

            return item;
        }

        public override async Task<IEnumerable<Event>> GetAllAsync()
        {
            var cacheKey = $"{EventsCacheKey}all";
            if (_cache.TryGetValue(cacheKey, out IEnumerable<Event>? cachedEvents))
            {
                return cachedEvents!;
            }

            var items = await _context.Events
                .Include(e => e.EventMedia)
                .AsNoTracking()
                .ToListAsync();

            _cache.Set(cacheKey, items, TimeSpan.FromHours(1));

            return items;
        }

        public async Task<(IEnumerable<Event> Items, int TotalCount)> GetAllAsync(int page, int pageSize, int? categoryId = null)
        {
            var cacheKey = $"{EventsCacheKey}paged_{page}_{pageSize}_{categoryId ?? 0}";
            if (_cache.TryGetValue(cacheKey, out (IEnumerable<Event> Items, int TotalCount) cachedResult))
            {
                return cachedResult;
            }

            var query = _context.Events
                .Include(e => e.EventMedia)
                .AsNoTracking()
                .AsQueryable();

            if (categoryId.HasValue)
            {
                query = query.Where(e => e.CategoryId == categoryId.Value);
            }

            var totalCount = await query.CountAsync();
            var items = await query
                .OrderByDescending(e => e.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            var result = (items.AsEnumerable(), totalCount);
            _cache.Set(cacheKey, result, TimeSpan.FromHours(1));

            return result;
        }

        public async Task<Event?> GetBySlugAsync(string slug)
        {
            var cacheKey = $"{EventsCacheKey}slug_{slug}";
            if (_cache.TryGetValue(cacheKey, out Event? cachedEvent))
            {
                return cachedEvent;
            }

            var item = await _context.Events
                .Include(e => e.EventMedia)
                .AsNoTracking()
                .FirstOrDefaultAsync(e => e.Slug == slug);

            if (item != null)
            {
                _cache.Set(cacheKey, item, TimeSpan.FromHours(1));
            }

            return item;
        }

        public override async Task<Event> AddAsync(Event entity)
        {
            var result = await base.AddAsync(entity);
            InvalidateCache();
            return result;
        }

        public override async Task<Event> UpdateAsync(Event entity)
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
            // Clear paged results
            var pageSizes = new[] { 10, 20, 50 };
            for (int p = 1; p <= 10; p++)
            {
                foreach (var size in pageSizes)
                {
                    _cache.Remove($"{EventsCacheKey}paged_{p}_{size}_0");
                }
            }
            _cache.Remove($"{EventsCacheKey}all");
        }
    }
}
