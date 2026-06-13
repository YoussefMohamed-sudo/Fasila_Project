using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;

namespace Application.Interfaces
{
    public interface IFAQService
    {
        Task<IEnumerable<FAQDto>> GetAllFAQsAsync();
        Task<FAQDto> GetFAQByIdAsync(int id);
        Task<FAQDto> CreateFAQAsync(CreateFAQDto faqDto);
        Task<FAQDto> UpdateFAQAsync(int id, UpdateFAQDto faqDto);
        Task<bool> DeleteFAQAsync(int id);
    }
}
