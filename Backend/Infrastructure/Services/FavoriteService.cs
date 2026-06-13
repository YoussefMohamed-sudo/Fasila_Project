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
    public class FavoriteService : IFavoriteService
    {
        private readonly ApplicationDbContext _context;

        public FavoriteService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<FavoriteDto>> GetFavoritesAsync(int userId)
        {
            return await _context.Favorites
                .Where(f => f.UserId == userId)
                .Include(f => f.Product)
                .OrderByDescending(f => f.CreatedAt)
                .Select(f => new FavoriteDto
                {
                    Id = f.Id,
                    UserId = f.UserId,
                    ProductId = f.ProductId,
                    ProductNameAr = f.Product.NameAr,
                    ProductNameEn = f.Product.NameEn,
                    ProductImageUrl = f.Product.ImageUrl ?? string.Empty,
                    ProductPrice = f.Product.Price,
                    CreatedAt = f.CreatedAt
                })
                .ToListAsync();
        }

        public async Task<ToggleFavoriteResult> ToggleFavoriteAsync(ToggleFavoriteDto dto)
        {
            var existing = await _context.Favorites
                .FirstOrDefaultAsync(f => f.UserId == dto.UserId && f.ProductId == dto.ProductId);

            if (existing != null)
            {
                _context.Favorites.Remove(existing);
                await _context.SaveChangesAsync();
                return new ToggleFavoriteResult { IsFavorite = false, Message = "Removed from favorites" };
            }
            else
            {
                var favorite = new Favorite
                {
                    UserId = dto.UserId,
                    ProductId = dto.ProductId,
                    CreatedAt = DateTime.UtcNow
                };
                _context.Favorites.Add(favorite);
                await _context.SaveChangesAsync();
                return new ToggleFavoriteResult { IsFavorite = true, Message = "Added to favorites" };
            }
        }

        public async Task<bool> IsFavoriteAsync(int userId, int productId)
        {
            return await _context.Favorites
                .AnyAsync(f => f.UserId == userId && f.ProductId == productId);
        }

        public async Task<HashSet<int>> GetFavoriteProductIdsAsync(int userId)
        {
            var ids = await _context.Favorites
                .Where(f => f.UserId == userId)
                .Select(f => f.ProductId)
                .ToListAsync();
            return new HashSet<int>(ids);
        }
    }
}
