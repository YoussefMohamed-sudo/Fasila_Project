using System.Threading.Tasks;
using Application.DTOs;

namespace Application.Interfaces
{
    public interface ICartService
    {
        Task<CartSummaryDto> GetCartAsync(int userId);
        Task<CartItemDto?> AddToCartAsync(AddToCartDto dto);
        Task<CartItemDto?> IncrementAsync(int cartItemId);
        Task<CartItemDto?> DecrementAsync(int cartItemId);
        Task<CartItemDto?> UpdateQuantityAsync(int cartItemId, int quantity);
        Task<bool> RemoveItemAsync(int cartItemId);
        Task<bool> ClearCartAsync(int userId);
    }
}
