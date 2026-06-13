using System;
using System.Threading.Tasks;
using Application.Interfaces;
using Domain.Entities;
using Domain.Interface;
// using UAParser; // Will need to install UAParser validation or simplistic parsing for now

namespace Application.Services
{
    public class AnalyticsService : IAnalyticsService
    {
        private readonly ISiteVisitRepository _siteVisitRepository;

        public AnalyticsService(ISiteVisitRepository siteVisitRepository)
        {
            _siteVisitRepository = siteVisitRepository;
        }

        public (Guid VisitorId, Guid SessionId) EnsureSession(Guid? visitorId, Guid? sessionId)
        {
            var vId = visitorId ?? Guid.NewGuid();
            var sId = sessionId ?? Guid.NewGuid();
            return (vId, sId);
        }

        public async Task TrackVisitAsync(string ipAddress, string pageUrl, string userAgent, string referrer, Guid? visitorId, Guid? sessionId)
        {
            // Simplistic User Agent Parsing (MVP)
            var deviceType = "Desktop";
            var os = "Unknown";
            var browser = "Unknown";

            if (!string.IsNullOrEmpty(userAgent))
            {
                var ua = userAgent.ToLower();
                if (ua.Contains("mobile") || ua.Contains("android") || ua.Contains("iphone"))
                    deviceType = "Mobile";
                else if (ua.Contains("tablet") || ua.Contains("ipad"))
                    deviceType = "Tablet";

                if (ua.Contains("windows")) os = "Windows";
                else if (ua.Contains("mac os")) os = "macOS";
                else if (ua.Contains("android")) os = "Android";
                else if (ua.Contains("linux")) os = "Linux";
                else if (ua.Contains("ios")) os = "iOS";

                if (ua.Contains("chrome") && !ua.Contains("edg")) browser = "Chrome";
                else if (ua.Contains("firefox")) browser = "Firefox";
                else if (ua.Contains("safari") && !ua.Contains("chrome")) browser = "Safari";
                else if (ua.Contains("edg")) browser = "Edge";
            }

            var visit = new SiteVisit
            {
                IpAddress = ipAddress,
                PageUrl = pageUrl,
                UserAgent = userAgent,
                Referrer = referrer,
                VisitorId = visitorId,
                SessionId = sessionId,
                DeviceType = deviceType,
                OS = os,
                Browser = browser,
                VisitedAt = DateTime.UtcNow
            };

            await _siteVisitRepository.AddAsync(visit);
        }

        public async Task<int> GetTotalVisitsAsync()
        {
            return await _siteVisitRepository.GetTotalVisitsAsync();
        }

        public async Task<(DateTime? Date, int Count)> GetMaxVisitsDayAsync()
        {
            return await _siteVisitRepository.GetMaxVisitsDayAsync();
        }

        public async Task<(string PageUrl, int Count)> GetMostVisitedPageAsync()
        {
            return await _siteVisitRepository.GetMostVisitedPageAsync();
        }
    }
}
