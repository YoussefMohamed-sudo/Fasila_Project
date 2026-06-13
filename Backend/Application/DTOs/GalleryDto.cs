using System;

namespace Application.DTOs
{
    public class GalleryDto
    {
        public int Id { get; set; }
        public string? TitleAr { get; set; }
        public string? TitleEn { get; set; }
        public string? DescriptionAr { get; set; }
        public string? DescriptionEn { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
        public int DisplayOrder { get; set; }
        public bool IsActive { get; set; }
        public bool ShowOnHomePage { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class CreateGalleryDto
    {
        public string? TitleAr { get; set; }
        public string? TitleEn { get; set; }
        public string? DescriptionAr { get; set; }
        public string? DescriptionEn { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
        public int DisplayOrder { get; set; }
        public bool IsActive { get; set; } = true;
        public bool ShowOnHomePage { get; set; } = true;
    }

    public class UpdateGalleryDto : CreateGalleryDto
    {
    }
}
