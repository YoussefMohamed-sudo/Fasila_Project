using Microsoft.AspNetCore.Mvc;
using Infrastructure.Data;
using System.Diagnostics;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DiagnosticsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<DiagnosticsController> _logger;

        public DiagnosticsController(ApplicationDbContext context, ILogger<DiagnosticsController> logger)
        {
            _context = context;
            _logger = logger;
        }

        [HttpGet("test-db-connection")]
        public async Task<IActionResult> TestDbConnection()
        {
            var stopwatch = Stopwatch.StartNew();
            
            try
            {
                // Test connection only
                var canConnect = await _context.Database.CanConnectAsync();
                var connectionTime = stopwatch.ElapsedMilliseconds;
                stopwatch.Restart();

                // Test simple query
                var productCount = await _context.Products.CountAsync();
                var queryTime = stopwatch.ElapsedMilliseconds;
                stopwatch.Restart();

                // Test query with includes
                var firstProduct = await _context.Products
                    .Include(p => p.Category)
                    .FirstOrDefaultAsync();
                var complexQueryTime = stopwatch.ElapsedMilliseconds;

                var result = new
                {
                    CanConnect = canConnect,
                    ConnectionTimeMs = connectionTime,
                    SimpleQueryTimeMs = queryTime,
                    ComplexQueryTimeMs = complexQueryTime,
                    ProductCount = productCount,
                    Status = GetPerformanceStatus(connectionTime, queryTime, complexQueryTime),
                    Recommendations = GetRecommendations(connectionTime, queryTime, complexQueryTime)
                };

                _logger.LogInformation(
                    "DB Performance Test: Connection={ConnectionMs}ms, SimpleQuery={QueryMs}ms, ComplexQuery={ComplexMs}ms",
                    connectionTime, queryTime, complexQueryTime
                );

                return Ok(result);
            }
            catch (Exception ex)
            {
                stopwatch.Stop();
                _logger.LogError(ex, "Database connection test failed");
                return StatusCode(500, new
                {
                    Error = "Database connection failed",
                    Message = ex.Message,
                    ElapsedMs = stopwatch.ElapsedMilliseconds
                });
            }
        }

        private string GetPerformanceStatus(long connectionMs, long queryMs, long complexQueryMs)
        {
            if (connectionMs < 50 && queryMs < 50 && complexQueryMs < 100)
                return "✅ Excellent - Database performance is optimal";
            
            if (connectionMs < 150 && queryMs < 100 && complexQueryMs < 200)
                return "⚠️ Good - Performance is acceptable but could be improved";
            
            return "🔴 Poor - Database performance needs optimization";
        }

        private List<string> GetRecommendations(long connectionMs, long queryMs, long complexQueryMs)
        {
            var recommendations = new List<string>();

            if (connectionMs > 150)
            {
                recommendations.Add("High connection latency detected. Consider using a database server closer to your application.");
                recommendations.Add("Verify connection pooling is enabled (already configured in your connection string).");
            }

            if (queryMs > 100)
            {
                recommendations.Add("Simple queries are slow. Check if database indexes exist on frequently queried columns.");
                recommendations.Add("Consider adding indexes on: CategoryId, IsActive, IsFeatured");
            }

            if (complexQueryMs > 200)
            {
                recommendations.Add("Complex queries with joins are slow. Review your Include() statements.");
                recommendations.Add("Consider using AsNoTracking() for read-only queries.");
                recommendations.Add("Use projection (Select) instead of loading entire entities when possible.");
            }

            if (recommendations.Count == 0)
            {
                recommendations.Add("Database performance is good! No immediate optimizations needed.");
            }

            return recommendations;
        }

        [HttpGet("test-api-performance")]
        public async Task<IActionResult> TestApiPerformance()
        {
            var stopwatch = Stopwatch.StartNew();
            
            // Simulate typical API call
            var products = await _context.Products
                .Include(p => p.Category)
                .Where(p => p.IsActive)
                .Take(20)
                .ToListAsync();
            
            var dbTime = stopwatch.ElapsedMilliseconds;
            stopwatch.Restart();

            // Simulate mapping/processing
            var result = products.Select(p => new
            {
                p.Id,
                p.NameAr,
                p.NameEn,
                p.ImageUrl,
                CategoryName = p.Category?.NameAr
            }).ToList();

            var processingTime = stopwatch.ElapsedMilliseconds;
            var totalTime = dbTime + processingTime;

            return Ok(new
            {
                TotalTimeMs = totalTime,
                DatabaseTimeMs = dbTime,
                ProcessingTimeMs = processingTime,
                ItemCount = result.Count,
                PerformanceBreakdown = new
                {
                    DatabasePercentage = Math.Round((double)dbTime / totalTime * 100, 1),
                    ProcessingPercentage = Math.Round((double)processingTime / totalTime * 100, 1)
                },
                Analysis = totalTime > 500 
                    ? "⚠️ Slow - Total time exceeds 500ms" 
                    : totalTime > 300 
                        ? "⚠️ Moderate - Could be faster" 
                        : "✅ Fast - Performance is good"
            });
        }
        [HttpGet("test-auth")]
        [Authorize]
        public IActionResult TestAuth()
        {
            var claims = User.Claims.Select(c => new { c.Type, c.Value }).ToList();
            var identity = User.Identity;
            
            return Ok(new
            {
                IsAuthenticated = identity?.IsAuthenticated,
                AuthenticationType = identity?.AuthenticationType,
                Name = identity?.Name,
                Claims = claims,
                NameIdentifier = User.FindFirstValue(ClaimTypes.NameIdentifier),
                Sub = User.FindFirstValue("sub"),
                Email = User.FindFirstValue(ClaimTypes.Email)
            });
        }
    }
}
