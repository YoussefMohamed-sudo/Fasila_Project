using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using AutoMapper;
using Domain.Entities;
using Domain.Interface;

namespace Application.Services
{
    public class ContactMessageService : IContactMessageService
    {
        private readonly IContactMessageRepository _contactMessageRepository;
        private readonly IMapper _mapper;

        public ContactMessageService(IContactMessageRepository contactMessageRepository, IMapper mapper)
        {
            _contactMessageRepository = contactMessageRepository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<ContactMessageDto>> GetAllMessagesAsync()
        {
            var messages = await _contactMessageRepository.GetAllAsync();
            return _mapper.Map<IEnumerable<ContactMessageDto>>(messages);
        }

        public async Task<ContactMessageDto> GetMessageByIdAsync(int id)
        {
            var message = await _contactMessageRepository.GetByIdAsync(id);
            return _mapper.Map<ContactMessageDto>(message);
        }

        public async Task<ContactMessageDto> CreateMessageAsync(CreateContactMessageDto messageDto)
        {
            var message = _mapper.Map<ContactMessage>(messageDto);
            message.IsRead = false;
            message.IsReplied = false;
            var createdMessage = await _contactMessageRepository.AddAsync(message);
            return _mapper.Map<ContactMessageDto>(createdMessage);
        }

        public async Task<ContactMessageDto> UpdateMessageAsync(int id, UpdateContactMessageDto messageDto)
        {
            var existingMessage = await _contactMessageRepository.GetByIdAsync(id);
            if (existingMessage == null) return null;

            _mapper.Map(messageDto, existingMessage);
            var updatedMessage = await _contactMessageRepository.UpdateAsync(existingMessage);
            return _mapper.Map<ContactMessageDto>(updatedMessage);
        }

        public async Task<bool> DeleteMessageAsync(int id)
        {
            return await _contactMessageRepository.DeleteAsync(id);
        }
    }
}
