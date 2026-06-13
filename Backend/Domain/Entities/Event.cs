using System;
using System.Collections.Generic;

namespace Domain.Entities
{
    public class Event
    {
        public int Id { get; set; }
        public string TitleAr { get; set; } = string.Empty;
        public string TitleEn { get; set; } = string.Empty;
        public string Slug { get; set; } = string.Empty;
        public string? DescriptionAr { get; set; }
        public string? DescriptionEn { get; set; }
        public DateTime Date { get; set; }
        public string LocationAr { get; set; } = string.Empty;
        public string LocationEn { get; set; } = string.Empty;
        public int? CategoryId { get; set; }
        public virtual Category? Category { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public virtual ICollection<EventMedia> EventMedia { get; set; } = new List<EventMedia>();
    }
}
