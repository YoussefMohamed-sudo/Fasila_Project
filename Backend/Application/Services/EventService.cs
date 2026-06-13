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
    public class EventService : IEventService
    {
        private readonly IEventRepository _eventRepository;
        private readonly IPhotoService _photoService;
        private readonly IMapper _mapper;
        public EventService(IEventRepository eventRepository, IPhotoService photoService, IMapper mapper)
        {
            _eventRepository = eventRepository;
            _photoService = photoService;
            _mapper = mapper;
        }

        public async Task<PagedResult<EventSummaryDto>> GetAllEventsAsync(int page, int pageSize, int? categoryId = null)
        {
            var (events, totalCount) = await _eventRepository.GetAllAsync(page, pageSize, categoryId);
            var eventDtos = _mapper.Map<IEnumerable<EventSummaryDto>>(events);
             
            return new PagedResult<EventSummaryDto>
            {
                Items = eventDtos,
                TotalCount = totalCount,
                PageNumber = page,
                PageSize = pageSize
            };
        }

        public async Task<EventDto> GetEventBySlugAsync(string slug)
        {
            var eventEntity = await _eventRepository.GetBySlugAsync(slug);
            return _mapper.Map<EventDto>(eventEntity);
        }

        public async Task<EventDto> GetEventByIdAsync(int id)
        {
            var eventEntity = await _eventRepository.GetByIdAsync(id);
            return _mapper.Map<EventDto>(eventEntity);
        }

        public async Task<EventDto> CreateEventAsync(CreateEventDto eventDto)
        {
            var eventEntity = _mapper.Map<Event>(eventDto);
            
            // Auto-generate slug
            eventEntity.Slug = Helpers.SlugHelper.GenerateSlug(eventEntity.TitleEn);

            // Ensure non-null values for database columns that might have NOT NULL constraints
            eventEntity.DescriptionAr ??= string.Empty;
            eventEntity.DescriptionEn ??= string.Empty;
            eventEntity.LocationAr ??= string.Empty;
            eventEntity.LocationEn ??= string.Empty;

            var createdEvent = await _eventRepository.AddAsync(eventEntity);
            
            return _mapper.Map<EventDto>(createdEvent);
        }

        public async Task<EventDto> UpdateEventAsync(int id, UpdateEventDto eventDto)
        {
            var existingEvent = await _eventRepository.GetByIdAsync(id);
            if (existingEvent == null) return null;

            // Clear existing media if new ones are provided
            if (eventDto.EventMedia != null)
            {
                existingEvent.EventMedia.Clear();
            }

            _mapper.Map(eventDto, existingEvent);
            
            // Ensure non-null values for database columns that might have NOT NULL constraints
            existingEvent.DescriptionAr ??= string.Empty;
            existingEvent.DescriptionEn ??= string.Empty;
            existingEvent.LocationAr ??= string.Empty;
            existingEvent.LocationEn ??= string.Empty;

            var updatedEvent = await _eventRepository.UpdateAsync(existingEvent);
            
            return _mapper.Map<EventDto>(updatedEvent);
        }

        public async Task<bool> DeleteEventAsync(int id)
        {
            var eventEntity = await _eventRepository.GetByIdAsync(id);
            if (eventEntity == null) return false;

            // Delete media files
            if (eventEntity.EventMedia != null)
            {
                foreach (var media in eventEntity.EventMedia)
                {
                    if (media.Type == Domain.Entities.MediaType.Image && !string.IsNullOrEmpty(media.Url))
                    {
                        await _photoService.DeletePhotoByUrlAsync(media.Url);
                    }
                }
            }

            return await _eventRepository.DeleteAsync(id);
        }
    }
}
