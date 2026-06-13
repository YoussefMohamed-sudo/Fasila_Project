using System;
using System.Threading.Tasks;

namespace Application.Interfaces
{
    public interface IAnalyticsService
    {
        Task TrackVisitAsync(string ipAddress, string pageUrl, string userAgent, string referrer, Guid? visitorId, Guid? sessionId);
        Task<int> GetTotalVisitsAsync();
        Task<(DateTime? Date, int Count)> GetMaxVisitsDayAsync();
        Task<(string PageUrl, int Count)> GetMostVisitedPageAsync();
        (Guid VisitorId, Guid SessionId) EnsureSession(Guid? visitorId, Guid? sessionId);
    }
}
