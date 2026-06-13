using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services
{
    public class AdvertisementService : IAdvertisementService
    {
        private readonly ApplicationDbContext _context;

        public AdvertisementService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<AdvertisementDto>> GetAllActiveAsync()
        {
            return await _context.Advertisements
                .Where(a => a.IsActive)
                .OrderBy(a => a.DisplayOrder)
                .Select(a => new AdvertisementDto
                {
                    Id = a.Id,
                    TitleAr = a.TitleAr,
                    TitleEn = a.TitleEn,
                    SubtitleAr = a.SubtitleAr,
                    SubtitleEn = a.SubtitleEn,
                    ImageUrl = a.ImageUrl,
                    LinkUrl = a.LinkUrl,
                    IsActive = a.IsActive,
                    DisplayOrder = a.DisplayOrder,
                    CreatedAt = a.CreatedAt
                })
                .ToListAsync();
        }

        public async Task<AdvertisementDto> CreateAsync(CreateAdvertisementDto dto)
        {
            var ad = new Advertisement
            {
                TitleAr = dto.TitleAr,
                TitleEn = dto.TitleEn,
                SubtitleAr = dto.SubtitleAr,
                SubtitleEn = dto.SubtitleEn,
                ImageUrl = dto.ImageUrl,
                LinkUrl = dto.LinkUrl,
                DisplayOrder = dto.DisplayOrder,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };
            _context.Advertisements.Add(ad);
            await _context.SaveChangesAsync();

            return new AdvertisementDto
            {
                Id = ad.Id,
                TitleAr = ad.TitleAr,
                TitleEn = ad.TitleEn,
                SubtitleAr = ad.SubtitleAr,
                SubtitleEn = ad.SubtitleEn,
                ImageUrl = ad.ImageUrl,
                LinkUrl = ad.LinkUrl,
                IsActive = ad.IsActive,
                DisplayOrder = ad.DisplayOrder,
                CreatedAt = ad.CreatedAt
            };
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var ad = await _context.Advertisements.FindAsync(id);
            if (ad == null) return false;
            _context.Advertisements.Remove(ad);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ToggleActiveAsync(int id)
        {
            var ad = await _context.Advertisements.FindAsync(id);
            if (ad == null) return false;
            ad.IsActive = !ad.IsActive;
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
