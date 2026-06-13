using System;
using System.Collections.Generic;

namespace Application.DTOs
{
    public class EventDto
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
        public List<EventMediaDto> EventMedia { get; set; } = new();
        public int? CategoryId { get; set; }
        public string? CategoryName { get; set; }
        public string? CategoryNameAr { get; set; }
        public string? CategoryNameEn { get; set; }
        public string? ImageUrl { get; set; }
        public string? VideoUrl { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class EventSummaryDto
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
        public string? ImageUrl { get; set; }
        public string? VideoUrl { get; set; }
        public int? CategoryId { get; set; }
        public string? CategoryName { get; set; }
        public string? CategoryNameAr { get; set; }
        public string? CategoryNameEn { get; set; }
        public DateTime CreatedAt { get; set; }
        public bool IsActive { get; set; }
    }

    public class EventMediaDto
    {
        public int Id { get; set; }
        public string Url { get; set; } = string.Empty;
        public MediaType Type { get; set; }
        public bool IsPrimary { get; set; }
        public int DisplayOrder { get; set; }
    }

    public enum MediaType
    {
        Image = 0,
        Video = 1
    }

    public class CreateEventDto
    {
        public string TitleAr { get; set; } = string.Empty;
        public string TitleEn { get; set; } = string.Empty;
        public string? DescriptionAr { get; set; }
        public string? DescriptionEn { get; set; }
        public DateTime Date { get; set; }
        public string LocationAr { get; set; } = string.Empty;
        public string LocationEn { get; set; } = string.Empty;
        public List<EventMediaDto>? EventMedia { get; set; }
        public int? CategoryId { get; set; }
    }

    public class UpdateEventDto
    {
        public string TitleAr { get; set; } = string.Empty;
        public string TitleEn { get; set; } = string.Empty;
        public string? DescriptionAr { get; set; }
        public string? DescriptionEn { get; set; }
        public DateTime Date { get; set; }
        public string LocationAr { get; set; } = string.Empty;
        public string LocationEn { get; set; } = string.Empty;
        public List<EventMediaDto>? EventMedia { get; set; }
        public int? CategoryId { get; set; }
        public bool IsActive { get; set; } = true;
    }
}
