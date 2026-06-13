using System;

namespace Application.DTOs
{
    public class TeamMemberDto
    {
        public int Id { get; set; }
        public string NameAr { get; set; } = string.Empty;
        public string NameEn { get; set; } = string.Empty;
        public string RoleAr { get; set; } = string.Empty;
        public string RoleEn { get; set; } = string.Empty;
        public string? ImageUrl { get; set; }
        public int DisplayOrder { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class TeamMemberCreateDto
    {
        public string NameAr { get; set; } = string.Empty;
        public string NameEn { get; set; } = string.Empty;
        public string RoleAr { get; set; } = string.Empty;
        public string RoleEn { get; set; } = string.Empty;
        public string? ImageUrl { get; set; }
        public int DisplayOrder { get; set; }
        public bool IsActive { get; set; } = true;
    }

    public class TeamMemberUpdateDto : TeamMemberCreateDto
    {
        public int Id { get; set; }
    }
}
