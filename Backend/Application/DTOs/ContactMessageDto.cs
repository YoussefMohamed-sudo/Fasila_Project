using System;

namespace Application.DTOs
{
    public class ContactMessageDto
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Email { get; set; }
        public string Phone { get; set; }
        public string Message { get; set; }
        public string MessageType { get; set; }
        public string? Position { get; set; }
        public string? CvUrl { get; set; }
        public string? CvPublicId { get; set; }
        public int CvPageCount { get; set; }

        public bool IsRead { get; set; }
        public bool IsReplied { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class CreateContactMessageDto
    {
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public string MessageType { get; set; } = string.Empty;
        public string? Position { get; set; }
        public string? CvUrl { get; set; }
        public string? CvPublicId { get; set; }
        public int CvPageCount { get; set; }
        public string? CaptchaToken { get; set; }
    }

    public class UpdateContactMessageDto
    {
        public bool? IsRead { get; set; }
        public bool? IsReplied { get; set; }
    }
}
