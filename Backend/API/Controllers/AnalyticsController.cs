using System;
using System.Threading.Tasks;
using Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AnalyticsController : ControllerBase
    {
        private readonly IAnalyticsService _analyticsService;

        public AnalyticsController(IAnalyticsService analyticsService)
        {
            _analyticsService = analyticsService;
        }

        [HttpPost("track")]
        public async Task<IActionResult> TrackVisit([FromBody] TrackVisitRequest request)
        {
            // Get or Set Cookies
            var visitorIdCookie = Request.Cookies["sb_vid"];
            var sessionIdCookie = Request.Cookies["sb_sid"];

            Guid? visitorId = null; 
            Guid? sessionId = null;

            if (Guid.TryParse(visitorIdCookie, out var vId)) visitorId = vId;
            if (Guid.TryParse(sessionIdCookie, out var sId)) sessionId = sId;

            var result = _analyticsService.EnsureSession(visitorId, sessionId);

            // Set/Refresh Cookies
            if (visitorId == null || visitorId != result.VisitorId)
            {
                Response.Cookies.Append("sb_vid", result.VisitorId.ToString(), new CookieOptions
                {
                    HttpOnly = true,
                    Expires = DateTime.UtcNow.AddYears(1),
                    SameSite = SameSiteMode.Lax,
                    Secure = false // Set to true in prod with SSL
                });
            }

            if (sessionId == null || sessionId != result.SessionId)
            {
               Response.Cookies.Append("sb_sid", result.SessionId.ToString(), new CookieOptions
               {
                   HttpOnly = true,
                   Expires = DateTime.UtcNow.AddMinutes(30),
                   SameSite = SameSiteMode.Lax,
                   Secure = false // Set to true in prod with SSL
               });
            }

            // Get standard headers
            var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
            var userAgent = Request.Headers["User-Agent"].ToString();
            var referrer = Request.Headers["Referer"].ToString();

            await _analyticsService.TrackVisitAsync(ip ?? "unknown", request.PageUrl, userAgent, referrer, result.VisitorId, result.SessionId);

            return Ok(new { success = true });
        }
    }

    public class TrackVisitRequest
    {
        public string PageUrl { get; set; } = string.Empty;
    }
}
