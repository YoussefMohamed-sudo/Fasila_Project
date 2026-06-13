using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;

namespace Application.Interfaces
{
    public interface IFavoriteService
    {
        Task<IEnumerable<FavoriteDto>> GetFavoritesAsync(int userId);
        Task<ToggleFavoriteResult> ToggleFavoriteAsync(ToggleFavoriteDto dto);
        Task<bool> IsFavoriteAsync(int userId, int productId);
        Task<HashSet<int>> GetFavoriteProductIdsAsync(int userId);
    }
}
