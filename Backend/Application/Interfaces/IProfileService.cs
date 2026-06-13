using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;

namespace Application.Interfaces
{
    public interface IProfileService
    {
        Task<UserProfileDto?> GetProfileAsync(int userId);
        Task<UserProfileDto?> UpdateProfileAsync(int userId, UpdateProfileDto dto);
        Task<IEnumerable<UserAddressDto>> GetAddressesAsync(int userId);
        Task<UserAddressDto> AddAddressAsync(int userId, CreateAddressDto dto);
        Task<bool> DeleteAddressAsync(int addressId, int userId);
    }
}
