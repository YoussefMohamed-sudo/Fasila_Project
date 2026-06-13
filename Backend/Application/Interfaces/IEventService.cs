using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;

namespace Application.Interfaces
{
    public interface IEventService
    {
        Task<PagedResult<EventSummaryDto>> GetAllEventsAsync(int page, int pageSize, int? categoryId = null);
        Task<EventDto> GetEventBySlugAsync(string slug);
        Task<EventDto> GetEventByIdAsync(int id);
        Task<EventDto> CreateEventAsync(CreateEventDto eventDto);
        Task<EventDto> UpdateEventAsync(int id, UpdateEventDto eventDto);
        Task<bool> DeleteEventAsync(int id);
    }
}
