using Application.Helpers;
using Application.Interfaces;
using CloudinaryDotNet;
using CloudinaryDotNet.Actions;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Options;
using System;
using System.IO;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class PhotoService : IPhotoService
    {
        private readonly Cloudinary _cloudinary;

        public PhotoService(IOptions<CloudinarySettings> config)
        {
            var acc = new Account(
                config.Value.CloudName,
                config.Value.ApiKey,
                config.Value.ApiSecret
            );

            _cloudinary = new Cloudinary(acc);
        }

        public async Task<string> UploadPhotoAsync(IFormFile file)
        {
            var uploadResult = new ImageUploadResult();

            if (file.Length > 0)
            {
                using var stream = file.OpenReadStream();
                var uploadParams = new ImageUploadParams
                {
                    File = new FileDescription(file.FileName, stream),
                    Transformation = new Transformation().Height(500).Width(500).Crop("fill").Gravity("face")
                };
                uploadResult = await _cloudinary.UploadAsync(uploadParams);
            }

            return uploadResult.SecureUrl.ToString();
        }

        public async Task<string> UploadVideoAsync(IFormFile file)
        {
            var uploadResult = new VideoUploadResult();

            if (file.Length > 0)
            {
                using var stream = file.OpenReadStream();
                var uploadParams = new VideoUploadParams
                {
                    File = new FileDescription(file.FileName, stream)
                };
                uploadResult = await _cloudinary.UploadAsync(uploadParams);
            }

            return uploadResult.SecureUrl.ToString();
        }



        public async Task<bool> DeletePhotoAsync(string publicId)
        {
            var deleteParams = new DeletionParams(publicId);
            var result = await _cloudinary.DestroyAsync(deleteParams);

            return result.Result == "ok";
        }

        public async Task<bool> DeletePhotoByUrlAsync(string url)
        {
            if (string.IsNullOrEmpty(url)) return true;

            try 
            {
                // Typical Cloudinary URL: https://res.cloudinary.com/cloud_name/image/upload/v12345/public_id.jpg
                // We need 'public_id'
                var parts = url.Split('/');
                var lastPart = parts[parts.Length - 1]; // e.g., 'public_id.jpg'
                var publicId = lastPart.Split('.')[0]; // e.g., 'public_id'

                // Handle cases where publicId might be in a folder (though Pyramids seems to use flat structure)
                // If it were in a folder: .../upload/v123/folder/public_id.jpg -> lastPart is still public_id.jpg
                // However, Cloudinary publicId includes the folder.
                
                // Let's refine the extraction to handle folders if they exist
                var uploadIndex = Array.IndexOf(parts, "upload");
                if (uploadIndex != -1 && parts.Length > uploadIndex + 2)
                {
                    // Everything after version (which starts with 'v') is the publicId
                    var startIndex = uploadIndex + 1;
                    if (parts[startIndex].StartsWith('v'))
                    {
                        startIndex++;
                    }
                    
                    var publicIdWithFolders = string.Join('/', parts.AsSpan(startIndex));
                    publicId = publicIdWithFolders.Split('.')[0];
                }

                return await DeletePhotoAsync(publicId);
            }
            catch (Exception)
            {
                // If parsing fails, we don't want to crash the entity deletion
                return false;
            }
        }
    }
}
