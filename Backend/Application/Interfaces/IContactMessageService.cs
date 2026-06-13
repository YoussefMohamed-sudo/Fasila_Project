using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;

namespace Application.Interfaces
{
    public interface IContactMessageService
    {
        Task<IEnumerable<ContactMessageDto>> GetAllMessagesAsync();
        Task<ContactMessageDto> GetMessageByIdAsync(int id);
        Task<ContactMessageDto> CreateMessageAsync(CreateContactMessageDto messageDto);
        Task<ContactMessageDto> UpdateMessageAsync(int id, UpdateContactMessageDto messageDto);
        Task<bool> DeleteMessageAsync(int id);
    }
}
