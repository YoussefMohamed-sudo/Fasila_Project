using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;

namespace Application.Interfaces
{
    public interface INewsletterSubscriberService
    {
        Task<IEnumerable<NewsletterSubscriberDto>> GetAllAsync();
        Task<NewsletterSubscriberDto> SubscribeAsync(CreateNewsletterSubscriberDto createDto);
        Task<bool> DeleteAsync(int id);
    }
}
