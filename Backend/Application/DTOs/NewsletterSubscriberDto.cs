using System;

namespace Application.DTOs
{
    public class NewsletterSubscriberDto
    {
        public int Id { get; set; }
        public string Email { get; set; } = string.Empty;
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class CreateNewsletterSubscriberDto
    {
        public string Email { get; set; } = string.Empty;
        public string? CaptchaToken { get; set; }
    }
}
