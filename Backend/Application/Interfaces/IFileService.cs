using Microsoft.AspNetCore.Http;
using System.Threading.Tasks;

namespace Application.Interfaces
{
    public class FileUploadResult
    {
        public string PublicId { get; set; } = string.Empty;
        public string Url { get; set; } = string.Empty;
        public int Pages { get; set; }
    }

    public interface IFileService
    {
        Task<FileUploadResult> UploadFileAsync(IFormFile file);
    }
}
