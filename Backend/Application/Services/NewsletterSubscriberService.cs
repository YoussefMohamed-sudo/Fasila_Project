using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using AutoMapper;
using Domain.Entities;
using Domain.Interface;

namespace Application.Services
{
    public class NewsletterSubscriberService : INewsletterSubscriberService
    {
        private readonly INewsletterSubscriberRepository _repository;
        private readonly IMapper _mapper;

        public NewsletterSubscriberService(INewsletterSubscriberRepository repository, IMapper mapper)
        {
            _repository = repository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<NewsletterSubscriberDto>> GetAllAsync()
        {
            var subscribers = await _repository.GetAllAsync();
            return _mapper.Map<IEnumerable<NewsletterSubscriberDto>>(subscribers);
        }

        public async Task<NewsletterSubscriberDto> SubscribeAsync(CreateNewsletterSubscriberDto createDto)
        {
            if (await _repository.ExistsByEmailAsync(createDto.Email))
            {
                throw new InvalidOperationException("Email is already subscribed.");
            }

            var subscriber = _mapper.Map<NewsletterSubscriber>(createDto);
            subscriber.CreatedAt = DateTime.UtcNow;
            subscriber.IsActive = true;

            var createdSubscriber = await _repository.AddAsync(subscriber);
            return _mapper.Map<NewsletterSubscriberDto>(createdSubscriber);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _repository.DeleteAsync(id);
        }
    }
}
