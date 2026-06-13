using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;

namespace Application.Interfaces
{
    public interface ITeamMemberService
    {
        Task<IEnumerable<TeamMemberDto>> GetAllAsync();
        Task<IEnumerable<TeamMemberDto>> GetActiveAsync();
        Task<TeamMemberDto?> GetByIdAsync(int id);
        Task<TeamMemberDto> CreateAsync(TeamMemberCreateDto createDto);
        Task<TeamMemberDto?> UpdateAsync(int id, TeamMemberUpdateDto updateDto);
        Task<bool> DeleteAsync(int id);
    }
}
