using System.Text.Json.Serialization;

namespace Domain.Entities
{
    public enum MediaType
    {
        Image = 0,
        Video = 1
    }

    public class EventMedia
    {
        public int Id { get; set; }
        public int EventId { get; set; }
        [JsonIgnore]
        public virtual Event Event { get; set; }
        public string Url { get; set; } = string.Empty;
        public MediaType Type { get; set; }
        public bool IsPrimary { get; set; }
        public int DisplayOrder { get; set; }
    }
}
