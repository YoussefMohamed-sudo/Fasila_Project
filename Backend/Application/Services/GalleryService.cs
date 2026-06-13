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
    public class GalleryService : IGalleryService
    {
        private readonly IGalleryRepository _galleryRepository;
        private readonly IPhotoService _photoService;
        private readonly IMapper _mapper;

        public GalleryService(IGalleryRepository galleryRepository, IPhotoService photoService, IMapper mapper)
        {
            _galleryRepository = galleryRepository;
            _photoService = photoService;
            _mapper = mapper;
        }

        public async Task<PagedResult<GalleryDto>> GetAllAsync(int page = 1, int pageSize = 20)
        {
            var allItems = await _galleryRepository.GetAllAsync();
            var totalCount = allItems.Count();
            var items = allItems
                .Skip((page - 1) * pageSize)
                .Take(pageSize);

            var dtos = _mapper.Map<IEnumerable<GalleryDto>>(items);
            
            return new PagedResult<GalleryDto>
            {
                Items = dtos,
                TotalCount = totalCount,
                PageNumber = page,
                PageSize = pageSize
            };
        }

        public async Task<IEnumerable<GalleryDto>> GetHomePageItemsAsync()
        {
            var items = await _galleryRepository.GetHomePageItemsAsync();
            return _mapper.Map<IEnumerable<GalleryDto>>(items);
        }

        public async Task<GalleryDto?> GetByIdAsync(int id)
        {
            var item = await _galleryRepository.GetByIdAsync(id);
            return _mapper.Map<GalleryDto>(item);
        }

        public async Task<GalleryDto> CreateAsync(CreateGalleryDto createGalleryDto)
        {
            var item = _mapper.Map<GalleryItem>(createGalleryDto);
            item.CreatedAt = DateTime.UtcNow;

            var createdItem = await _galleryRepository.AddAsync(item);
            return _mapper.Map<GalleryDto>(createdItem);
        }

        public async Task<GalleryDto?> UpdateAsync(int id, UpdateGalleryDto updateGalleryDto)
        {
            var existingItem = await _galleryRepository.GetByIdAsync(id);
            if (existingItem == null) return null;

            _mapper.Map(updateGalleryDto, existingItem);
            var updatedItem = await _galleryRepository.UpdateAsync(existingItem);
            return _mapper.Map<GalleryDto>(updatedItem);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var item = await _galleryRepository.GetByIdAsync(id);
            if (item != null && !string.IsNullOrEmpty(item.ImageUrl))
            {
                await _photoService.DeletePhotoByUrlAsync(item.ImageUrl);
            }

            return await _galleryRepository.DeleteAsync(id);
        }
    }
}
