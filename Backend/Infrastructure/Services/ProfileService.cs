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
    public class ProfileService : IProfileService
    {
        private readonly ApplicationDbContext _context;

        public ProfileService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<UserProfileDto?> GetProfileAsync(int userId)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return null;

            return new UserProfileDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                FullName = user.FullName,
                Phone = user.Phone,
                CreatedAt = user.CreatedAt,
                TotalOrders = await _context.Orders.CountAsync(o => o.UserId == userId),
                FavoriteItemsCount = await _context.Favorites.CountAsync(f => f.UserId == userId)
            };
        }

        public async Task<UserProfileDto?> UpdateProfileAsync(int userId, UpdateProfileDto dto)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return null;

            if (!string.IsNullOrWhiteSpace(dto.FullName))
                user.FullName = dto.FullName;

            if (!string.IsNullOrWhiteSpace(dto.Phone))
                user.Phone = dto.Phone;

            if (!string.IsNullOrWhiteSpace(dto.Username))
                user.Username = dto.Username;

            user.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return new UserProfileDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                FullName = user.FullName,
                Phone = user.Phone,
                CreatedAt = user.CreatedAt,
                TotalOrders = await _context.Orders.CountAsync(o => o.UserId == userId),
                FavoriteItemsCount = await _context.Favorites.CountAsync(f => f.UserId == userId)
            };
        }

        public async Task<IEnumerable<UserAddressDto>> GetAddressesAsync(int userId)
        {
            return await _context.UserAddresses
                .Where(a => a.UserId == userId)
                .OrderByDescending(a => a.IsDefault)
                .ThenByDescending(a => a.CreatedAt)
                .Select(a => new UserAddressDto
                {
                    Id = a.Id,
                    UserId = a.UserId,
                    Label = a.Label,
                    Address = a.Address,
                    City = a.City,
                    IsDefault = a.IsDefault,
                    CreatedAt = a.CreatedAt
                })
                .ToListAsync();
        }

        public async Task<UserAddressDto> AddAddressAsync(int userId, CreateAddressDto dto)
        {
            if (dto.IsDefault)
            {
                var existingDefaults = _context.UserAddresses
                    .Where(a => a.UserId == userId && a.IsDefault);
                await existingDefaults.ForEachAsync(a => a.IsDefault = false);
            }

            var address = new UserAddress
            {
                UserId = userId,
                Label = dto.Label,
                Address = dto.Address,
                City = dto.City,
                IsDefault = dto.IsDefault,
                CreatedAt = DateTime.UtcNow
            };

            _context.UserAddresses.Add(address);
            await _context.SaveChangesAsync();

            return new UserAddressDto
            {
                Id = address.Id,
                UserId = address.UserId,
                Label = address.Label,
                Address = address.Address,
                City = address.City,
                IsDefault = address.IsDefault,
                CreatedAt = address.CreatedAt
            };
        }

        public async Task<bool> DeleteAddressAsync(int addressId, int userId)
        {
            var address = await _context.UserAddresses
                .FirstOrDefaultAsync(a => a.Id == addressId && a.UserId == userId);
            if (address == null) return false;
            _context.UserAddresses.Remove(address);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
