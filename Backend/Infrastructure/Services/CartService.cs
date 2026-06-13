using System;
using System.Linq;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using Domain.Entities;
using Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services
{
    public class CartService : ICartService
    {
        private readonly ApplicationDbContext _context;

        public CartService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<CartSummaryDto> GetCartAsync(int userId)
        {
            var items = await _context.CartItems
                .Where(c => c.UserId == userId)
                .Include(c => c.Product)
                .OrderBy(c => c.CreatedAt)
                .Select(c => new CartItemDto
                {
                    Id = c.Id,
                    UserId = c.UserId,
                    ProductId = c.ProductId,
                    ProductNameAr = c.Product.NameAr,
                    ProductNameEn = c.Product.NameEn,
                    ProductImageUrl = c.Product.ImageUrl ?? string.Empty,
                    ProductPrice = c.Product.Price,
                    Quantity = c.Quantity,
                    CreatedAt = c.CreatedAt
                })
                .ToListAsync();

            return new CartSummaryDto
            {
                Items = items,
                TotalAmount = items.Sum(i => i.ProductPrice * i.Quantity),
                TotalItems = items.Sum(i => i.Quantity)
            };
        }

        public async Task<CartItemDto?> AddToCartAsync(AddToCartDto dto)
        {
            var existing = await _context.CartItems
                .Include(c => c.Product)
                .FirstOrDefaultAsync(c => c.UserId == dto.UserId && c.ProductId == dto.ProductId);

            if (existing != null)
            {
                existing.Quantity += dto.Quantity;
                existing.UpdatedAt = DateTime.UtcNow;
                await _context.SaveChangesAsync();
                return MapToDto(existing);
            }

            var product = await _context.Products.FindAsync(dto.ProductId);
            if (product == null) return null;

            var cartItem = new CartItem
            {
                UserId = dto.UserId,
                ProductId = dto.ProductId,
                Quantity = dto.Quantity > 0 ? dto.Quantity : 1,
                CreatedAt = DateTime.UtcNow
            };
            _context.CartItems.Add(cartItem);
            await _context.SaveChangesAsync();

            cartItem.Product = product;
            return MapToDto(cartItem);
        }

        public async Task<CartItemDto?> IncrementAsync(int cartItemId)
        {
            var item = await _context.CartItems
                .Include(c => c.Product)
                .FirstOrDefaultAsync(c => c.Id == cartItemId);
            if (item == null) return null;
            item.Quantity++;
            item.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return MapToDto(item);
        }

        public async Task<CartItemDto?> DecrementAsync(int cartItemId)
        {
            var item = await _context.CartItems
                .Include(c => c.Product)
                .FirstOrDefaultAsync(c => c.Id == cartItemId);
            if (item == null) return null;

            if (item.Quantity <= 1)
            {
                _context.CartItems.Remove(item);
                await _context.SaveChangesAsync();
                return null; // Signals item was removed
            }

            item.Quantity--;
            item.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return MapToDto(item);
        }

        public async Task<CartItemDto?> UpdateQuantityAsync(int cartItemId, int quantity)
        {
            var item = await _context.CartItems
                .Include(c => c.Product)
                .FirstOrDefaultAsync(c => c.Id == cartItemId);
            if (item == null) return null;

            if (quantity <= 0)
            {
                _context.CartItems.Remove(item);
                await _context.SaveChangesAsync();
                return null; // Signals item was removed
            }

            item.Quantity = quantity;
            item.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return MapToDto(item);
        }

        public async Task<bool> RemoveItemAsync(int cartItemId)
        {
            var item = await _context.CartItems.FindAsync(cartItemId);
            if (item == null) return false;
            _context.CartItems.Remove(item);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> ClearCartAsync(int userId)
        {
            var items = _context.CartItems.Where(c => c.UserId == userId);
            _context.CartItems.RemoveRange(items);
            await _context.SaveChangesAsync();
            return true;
        }

        private static CartItemDto MapToDto(CartItem item) => new CartItemDto
        {
            Id = item.Id,
            UserId = item.UserId,
            ProductId = item.ProductId,
            ProductNameAr = item.Product?.NameAr ?? string.Empty,
            ProductNameEn = item.Product?.NameEn ?? string.Empty,
            ProductImageUrl = item.Product?.ImageUrl ?? string.Empty,
            ProductPrice = item.Product?.Price ?? 0,
            Quantity = item.Quantity,
            CreatedAt = item.CreatedAt
        };
    }
}
