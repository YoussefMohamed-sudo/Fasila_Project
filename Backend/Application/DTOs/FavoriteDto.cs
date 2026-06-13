using System;
using System.Collections.Generic;

namespace Application.DTOs
{
    public class FavoriteDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public int ProductId { get; set; }
        public string ProductNameAr { get; set; } = string.Empty;
        public string ProductNameEn { get; set; } = string.Empty;
        public string ProductImageUrl { get; set; } = string.Empty;
        public decimal ProductPrice { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class ToggleFavoriteDto
    {
        public int UserId { get; set; }
        public int ProductId { get; set; }
    }

    public class ToggleFavoriteResult
    {
        public bool IsFavorite { get; set; }
        public string Message { get; set; } = string.Empty;
    }
}
