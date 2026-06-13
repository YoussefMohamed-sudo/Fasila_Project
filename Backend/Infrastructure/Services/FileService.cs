using Application.Helpers;
using Application.Interfaces;
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;
using System;
using System.IO;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class FileService : IFileService
    {
        private readonly Cloudinary _cloudinary;

        public FileService(IOptions<CloudinarySettings> config)
        {
            var acc = new Account(
                config.Value.CloudName,
                config.Value.ApiKey,
                config.Value.ApiSecret
            );

            _cloudinary = new Cloudinary(acc);
        }

        public async Task<FileUploadResult> UploadFileAsync(IFormFile file)
        {
            if (file == null || file.Length == 0) 
                return new FileUploadResult();

            using var stream = file.OpenReadStream();
            var extension = Path.GetExtension(file.FileName).ToLower();
            var isPdf = extension == ".pdf";
            var publicId = $"cv_{Guid.NewGuid()}{extension}";
            
            RawUploadResult uploadResult;

            if (isPdf)
            {
                // Uploading PDF as Image resource type allows us to use page transformations
                var uploadParams = new ImageUploadParams
                {
                    File = new FileDescription(file.FileName, stream),
                    PublicId = publicId,
                    Folder = "cvs"
                };
                uploadResult = await _cloudinary.UploadAsync(uploadParams);
            }
            else
            {
                var uploadParams = new RawUploadParams
                {
                    File = new FileDescription(file.FileName, stream),
                    PublicId = publicId,
                    Folder = "cvs"
                };
                uploadResult = await _cloudinary.UploadAsync(uploadParams);
            }

            return new FileUploadResult
            {
                PublicId = uploadResult.PublicId,
                Url = uploadResult.SecureUrl?.ToString() ?? string.Empty,
                Pages = (uploadResult as ImageUploadResult)?.Pages ?? 0
            };
        }
    }
}
