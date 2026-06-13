using System;

namespace Application.DTOs
{
    public class ArticleDto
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
        public DateTime PublishedDate { get; set; }
        public string Author { get; set; } = string.Empty;
        public DateTime? LastModifiedDate { get; set; }
        public bool IsActive { get; set; }
        public bool IsFeatured { get; set; }
        public int? CategoryId { get; set; }
        public string? CategoryName { get; set; }
        public string? CategoryNameAr { get; set; }
        public string? CategoryNameEn { get; set; }
    }

    public class ArticleSummaryDto
    {
        public int Id { get; set; }
        public string TitleAr { get; set; } = string.Empty;
        public string TitleEn { get; set; } = string.Empty;
        public string Slug { get; set; } = string.Empty;
        public string? SummaryAr { get; set; }
        public string? SummaryEn { get; set; }
        public string? ImageUrl { get; set; }
        public DateTime PublishedDate { get; set; }
        public string Author { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public bool IsFeatured { get; set; }
        public int? CategoryId { get; set; }
        public string? CategoryName { get; set; }
        public string? CategoryNameAr { get; set; }
        public string? CategoryNameEn { get; set; }
    }

    public class CreateArticleDto
    {
        public string TitleAr { get; set; } = string.Empty;
        public string TitleEn { get; set; } = string.Empty;
        public string ContentAr { get; set; } = string.Empty;
        public string ContentEn { get; set; } = string.Empty;
        public string? SummaryAr { get; set; }
        public string? SummaryEn { get; set; }
        public string? ImageUrl { get; set; }
        public string Author { get; set; } = string.Empty;
        public bool IsFeatured { get; set; }
        public int? CategoryId { get; set; }
    }

    public class UpdateArticleDto
    {
        public string TitleAr { get; set; } = string.Empty;
        public string TitleEn { get; set; } = string.Empty;
        public string ContentAr { get; set; } = string.Empty;
        public string ContentEn { get; set; } = string.Empty;
        public string? SummaryAr { get; set; }
        public string? SummaryEn { get; set; }
        public string? ImageUrl { get; set; }
        public string Author { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public bool IsFeatured { get; set; }
        public int? CategoryId { get; set; }
    }
}
