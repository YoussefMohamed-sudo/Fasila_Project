using System;

namespace Domain.Entities
{
    public class ContactMessage
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public string MessageType { get; set; } = string.Empty; // "Contact" or "JobApplication"
        public string? Position { get; set; } // For job applications
        public string? CvUrl { get; set; } // For job applications
        public string? CvPublicId { get; set; } // Cloudinary PublicId
        public int CvPageCount { get; set; } // Number of pages in the CV (for images)
        public bool IsRead { get; set; }
        public bool IsReplied { get; set; }
        public DateTime? RepliedAt { get; set; }
        public int? RepliedBy { get; set; }
        public virtual User? RepliedByUser { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
