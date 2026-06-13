using Microsoft.AspNetCore.Http;
using System.Threading.Tasks;

namespace Application.Interfaces
{
    public interface IPhotoService
    {
        Task<string> UploadPhotoAsync(IFormFile file);
        Task<string> UploadVideoAsync(IFormFile file);

        Task<bool> DeletePhotoAsync(string publicId);
        Task<bool> DeletePhotoByUrlAsync(string url);
    }
}
