using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;

namespace Application.Interfaces
{
    public interface IPartnerService
    {
        Task<IEnumerable<PartnerDto>> GetAllAsync();
        Task<IEnumerable<PartnerDto>> GetActiveAsync();
        Task<PartnerDto?> GetByIdAsync(int id);
        Task<PartnerDto> CreateAsync(CreatePartnerDto createPartnerDto);
        Task<PartnerDto?> UpdateAsync(int id, UpdatePartnerDto updatePartnerDto);
        Task<bool> DeleteAsync(int id);
    }
}
