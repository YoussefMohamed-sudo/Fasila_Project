using System;

namespace Domain.Entities
{
    public class Review
    {
        public int Id { get; set; }
        public string CustomerName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public int Rating { get; set; } // 1-5
        public bool IsApproved { get; set; }
        public bool IsFeatured { get; set; }
        public int? ProductId { get; set; }
        public virtual Product? Product { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
