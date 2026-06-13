using System.Threading.Tasks;
using Application.Interfaces;
using Domain.Interface;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class DashboardController : ControllerBase
    {
        private readonly IAnalyticsService _analyticsService;

        public DashboardController(IAnalyticsService analyticsService)
        {
            _analyticsService = analyticsService;
        }

        [HttpGet("stats")]
        //[Authorize(Roles = "Admin")] // Secured endpoint for dashboard
        public async Task<IActionResult> GetStats()
        {
            var totalVisits = await _analyticsService.GetTotalVisitsAsync();
            var maxDay = await _analyticsService.GetMaxVisitsDayAsync();
            var topPage = await _analyticsService.GetMostVisitedPageAsync();

            return Ok(new
            {
                TotalVisits = totalVisits,
                MaxVisitsDay = maxDay.Date,
                MaxVisitsCount = maxDay.Count,
                MostVisitedPage = topPage.PageUrl,
                MostVisitedPageCount = topPage.Count
            });
        }
    }
}
