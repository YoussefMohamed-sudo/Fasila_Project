using System;

namespace Application.DTOs
{
    public class ReviewDto
    {
        public int Id { get; set; }
        public string CustomerName { get; set; }
        public string Email { get; set; }
        public string Content { get; set; }
        public int Rating { get; set; }
        public bool IsApproved { get; set; }
        public bool IsFeatured { get; set; }
        public int? ProductId { get; set; }
        public string ProductName { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class CreateReviewDto
    {
        public string CustomerName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public int Rating { get; set; }
        public int? ProductId { get; set; }
    }

    public class UpdateReviewDto
    {
        public bool? IsApproved { get; set; }
        public bool? IsFeatured { get; set; }
    }
}
