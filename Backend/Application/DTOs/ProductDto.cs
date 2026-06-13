using System;
using System.Collections.Generic;

namespace Application.DTOs
{
    public class ProductDto
    {
        public int Id { get; set; }
        public string NameAr { get; set; } = string.Empty;
        public string NameEn { get; set; } = string.Empty;
        public string Slug { get; set; } = string.Empty;
        public string DescriptionAr { get; set; } = string.Empty;
        public string DescriptionEn { get; set; } = string.Empty;
        public string ImageUrl { get; set; } = string.Empty;
        public string UsageInstructionsAr { get; set; } = string.Empty;
        public string UsageInstructionsEn { get; set; } = string.Empty;
        public int CategoryId { get; set; }
        public string CategoryName { get; set; }
        public string CategoryNameAr { get; set; }
        public string CategoryNameEn { get; set; }
        public bool IsActive { get; set; }
        public bool IsFeatured { get; set; }
        public decimal Price { get; set; }
        public int StockQuantity { get; set; }
        public DateTime CreatedAt { get; set; }
        public List<ProductImageDto> ProductImages { get; set; } = new List<ProductImageDto>();
        public List<ProductSpecificationDto> ProductSpecifications { get; set; } = new List<ProductSpecificationDto>();
        public double AverageRating { get; set; }
        public int ReviewCount { get; set; }
        public bool IsFav { get; set; }
        public List<ReviewDto> Reviews { get; set; } = new List<ReviewDto>();
    }

    public class ProductSummaryDto
    {
        public int Id { get; set; }
        public string NameAr { get; set; } = string.Empty;
        public string NameEn { get; set; } = string.Empty;
        public string Slug { get; set; } = string.Empty;
        public string ImageUrl { get; set; } = string.Empty;
        public int CategoryId { get; set; }
        public string CategoryName { get; set; }
        public string CategoryNameAr { get; set; }
        public string CategoryNameEn { get; set; }
        public bool IsActive { get; set; }
        public bool IsFeatured { get; set; }
        public decimal Price { get; set; }
        public int StockQuantity { get; set; }
        public DateTime CreatedAt { get; set; }
        public double AverageRating { get; set; }
        public int ReviewCount { get; set; }
        public bool IsFav { get; set; }
    }

    public class ProductSpecificationDto
    {
        public int Id { get; set; }
        public string NameAr { get; set; } = string.Empty;
        public string NameEn { get; set; } = string.Empty;
        public string ValueAr { get; set; } = string.Empty;
        public string ValueEn { get; set; } = string.Empty;
        public string Icon { get; set; } = string.Empty;
        public int DisplayOrder { get; set; }
    }

    public class CreateProductDto
    {
        public string NameAr { get; set; } = string.Empty;
        public string NameEn { get; set; } = string.Empty;
        public string? DescriptionAr { get; set; }
        public string? DescriptionEn { get; set; }
        public string? ImageUrl { get; set; }
        public string? UsageInstructionsAr { get; set; }
        public string? UsageInstructionsEn { get; set; }
        public int CategoryId { get; set; }
        public bool IsFeatured { get; set; }
        public decimal Price { get; set; }
        public int StockQuantity { get; set; }
        public List<CreateProductImageDto> ProductImages { get; set; } = new List<CreateProductImageDto>();
        public List<CreateProductSpecificationDto> ProductSpecifications { get; set; } = new List<CreateProductSpecificationDto>();
    }

    public class CreateProductSpecificationDto
    {
        public string NameAr { get; set; } = string.Empty;
        public string NameEn { get; set; } = string.Empty;
        public string ValueAr { get; set; } = string.Empty;
        public string ValueEn { get; set; } = string.Empty;
        public string Icon { get; set; } = string.Empty;
        public int DisplayOrder { get; set; }
    }

    public class UpdateProductDto
    {
        public string NameAr { get; set; } = string.Empty;
        public string NameEn { get; set; } = string.Empty;
        public string? DescriptionAr { get; set; }
        public string? DescriptionEn { get; set; }
        public string? ImageUrl { get; set; }
        public string? UsageInstructionsAr { get; set; }
        public string? UsageInstructionsEn { get; set; }
        public int CategoryId { get; set; }
        public bool IsActive { get; set; }
        public bool IsFeatured { get; set; }
        public decimal Price { get; set; }
        public int StockQuantity { get; set; }
        public List<CreateProductImageDto> ProductImages { get; set; } = new List<CreateProductImageDto>();
        public List<CreateProductSpecificationDto> ProductSpecifications { get; set; } = new List<CreateProductSpecificationDto>();
    }
}