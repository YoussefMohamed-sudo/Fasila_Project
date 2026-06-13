using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;

namespace Application.Interfaces
{
    public interface IGalleryService
    {
        Task<PagedResult<GalleryDto>> GetAllAsync(int page = 1, int pageSize = 20);
        Task<IEnumerable<GalleryDto>> GetHomePageItemsAsync();
        Task<GalleryDto?> GetByIdAsync(int id);
        Task<GalleryDto> CreateAsync(CreateGalleryDto createGalleryDto);
        Task<GalleryDto?> UpdateAsync(int id, UpdateGalleryDto updateGalleryDto);
        Task<bool> DeleteAsync(int id);
    }
}
