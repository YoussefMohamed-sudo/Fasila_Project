using System.Threading.Tasks;
using Domain.Entities;
using Domain.Interface;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Repositories
{
    public class SiteVisitRepository : GenericRepository<SiteVisit>, ISiteVisitRepository
    {
        public SiteVisitRepository(ApplicationDbContext context) : base(context)
        {
        }

        public async Task<int> GetTotalVisitsAsync()
        {
            // Count unique sessions, fallback to ID if session is null (legacy data)
            return await _context.Set<SiteVisit>()
                .Select(v => v.SessionId)
                .Distinct()
                .CountAsync();
        }

        public async Task<(DateTime? Date, int Count)> GetMaxVisitsDayAsync()
        {
            var result = await _context.Set<SiteVisit>()
                .GroupBy(v => v.VisitedAt.Date)
                .Select(g => new { Date = g.Key, Count = g.Select(v => v.SessionId).Distinct().Count() })
                .OrderByDescending(g => g.Count)
                .FirstOrDefaultAsync();

            return result != null ? (result.Date, result.Count) : (null, 0);
        }

        public async Task<(string PageUrl, int Count)> GetMostVisitedPageAsync()
        {
            var result = await _context.Set<SiteVisit>()
                .Where(v => !string.IsNullOrEmpty(v.PageUrl))
                .GroupBy(v => v.PageUrl)
                .Select(g => new { PageUrl = g.Key, Count = g.Count() }) // Count hits (views), not just sessions
                .OrderByDescending(g => g.Count)
                .FirstOrDefaultAsync();

            return result != null ? (result.PageUrl, result.Count) : (string.Empty, 0);
        }
    }
}
