using System.Collections.Generic;
using System.Threading.Tasks;
using Application.DTOs;

namespace Application.Interfaces
{
    public interface IReviewService
    {
        Task<IEnumerable<ReviewDto>> GetAllReviewsAsync();
        Task<IEnumerable<ReviewDto>> GetApprovedReviewsAsync();
        Task<IEnumerable<ReviewDto>> GetFeaturedReviewsAsync();
        Task<IEnumerable<ReviewDto>> GetReviewsByProductIdAsync(int productId);
        Task<ReviewDto> GetReviewByIdAsync(int id);
        Task<ReviewDto> CreateReviewAsync(CreateReviewDto reviewDto);
        Task<ReviewDto> UpdateReviewAsync(int id, UpdateReviewDto reviewDto);
        Task<ReviewDto> ToggleFeaturedAsync(int id);
        Task<bool> DeleteReviewAsync(int id);
    }
}
