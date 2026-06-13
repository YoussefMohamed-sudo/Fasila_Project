using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;

namespace Application.Interfaces
{
    public interface IAdvertisementService
    {
        Task<IEnumerable<AdvertisementDto>> GetAllActiveAsync();
        Task<AdvertisementDto> CreateAsync(CreateAdvertisementDto dto);
        Task<bool> DeleteAsync(int id);
        Task<bool> ToggleActiveAsync(int id);
    }
}
