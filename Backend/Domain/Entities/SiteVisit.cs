using System;

namespace Domain.Entities
{
    public class SiteVisit
    {
        public int Id { get; set; }
        public Guid? VisitorId { get; set; } // Cookie: 'sb_vid' (Persistent)
        public Guid? SessionId { get; set; } // Cookie: 'sb_sid' (30 mins)
        public string IpAddress { get; set; } = string.Empty;
        public string PageUrl { get; set; } = string.Empty;
        public string? Referrer { get; set; }
        public string? UserAgent { get; set; }
        public string? DeviceType { get; set; } // Mobile, Desktop, Tablet
        public string? Browser { get; set; } // Chrome, Edge, etc.
        public string? OS { get; set; } // Windows, Android, etc.
        public string? Country { get; set; } // ISO Code if available
        public DateTime VisitedAt { get; set; } = DateTime.UtcNow;
    }
}
