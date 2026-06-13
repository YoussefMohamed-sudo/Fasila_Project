using System;
using System.Collections.Generic;

namespace Application.DTOs
{
    public class CategoryDto
    {
        public int Id { get; set; }
        public string NameAr { get; set; }
        public string NameEn { get; set; }
        public Domain.Enums.CategoryType Type { get; set; }
        public string DescriptionAr { get; set; }
        public string DescriptionEn { get; set; }
        public int? ParentCategoryId { get; set; }
        public string ParentCategoryName { get; set; }
        public string ImageUrl { get; set; }
        public bool IsActive { get; set; }
        public int DisplayOrder { get; set; }
        public List<CategoryDto> SubCategories { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class CategoryWithProductsDto : CategoryDto
    {
        public List<ProductSummaryDto> Products { get; set; } = new List<ProductSummaryDto>();
    }

    public class CreateCategoryDto
    {
        public string NameAr { get; set; } = string.Empty;
        public string NameEn { get; set; } = string.Empty;
        public Domain.Enums.CategoryType Type { get; set; } = Domain.Enums.CategoryType.Product;
        public string? DescriptionAr { get; set; }
        public string? DescriptionEn { get; set; }
        public int? ParentCategoryId { get; set; }
        public string? ImageUrl { get; set; }
        public int DisplayOrder { get; set; } = 0;
    }

    public class UpdateCategoryDto
    {
        public string NameAr { get; set; } = string.Empty;
        public string NameEn { get; set; } = string.Empty;
        public Domain.Enums.CategoryType Type { get; set; } = Domain.Enums.CategoryType.Product;
        public string? DescriptionAr { get; set; }
        public string? DescriptionEn { get; set; }
        public int? ParentCategoryId { get; set; }
        public string? ImageUrl { get; set; }
        public bool IsActive { get; set; } = true;
        public int DisplayOrder { get; set; } = 0;
    }
}
