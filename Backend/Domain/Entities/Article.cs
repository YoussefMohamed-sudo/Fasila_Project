using System;

namespace Domain.Entities
{
    public class Article
    {
        public int Id { get; set; }
        public string TitleAr { get; set; } = string.Empty;
        public string TitleEn { get; set; } = string.Empty;
        public string Slug { get; set; } = string.Empty;
        public string ContentAr { get; set; } = string.Empty;
        public string ContentEn { get; set; } = string.Empty;
        public string? SummaryAr { get; set; }
        public string? SummaryEn { get; set; }
        public string? ImageUrl { get; set; }
        public DateTime PublishedDate { get; set; } = DateTime.UtcNow;
        public DateTime? LastModifiedDate { get; set; }
        public string Author { get; set; } = string.Empty;
        public int? CategoryId { get; set; }
        public virtual Category? Category { get; set; }
        public bool IsActive { get; set; } = true;
        public bool IsFeatured { get; set; } = false;
    }
}