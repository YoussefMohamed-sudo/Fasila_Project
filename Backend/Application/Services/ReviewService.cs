using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Application.DTOs;
using Application.Interfaces;
using AutoMapper;
using Domain.Entities;
using Domain.Interface;

namespace Application.Services
{
    public class ReviewService : IReviewService
    {
        private readonly IReviewRepository _reviewRepository;
        private readonly IMapper _mapper;

        public ReviewService(IReviewRepository reviewRepository, IMapper mapper)
        {
            _reviewRepository = reviewRepository;
            _mapper = mapper;
        }

        public async Task<IEnumerable<ReviewDto>> GetAllReviewsAsync()
        {
            var reviews = await _reviewRepository.GetAllAsync();
            return _mapper.Map<IEnumerable<ReviewDto>>(reviews);
        }

        public async Task<IEnumerable<ReviewDto>> GetApprovedReviewsAsync()
        {
            var reviews = await _reviewRepository.GetAllAsync();
            return _mapper.Map<IEnumerable<ReviewDto>>(reviews.Where(r => r.IsApproved));
        }
        
        public async Task<IEnumerable<ReviewDto>> GetFeaturedReviewsAsync()
        {
            var reviews = await _reviewRepository.GetAllAsync();
            return _mapper.Map<IEnumerable<ReviewDto>>(reviews.Where(r => r.IsFeatured && r.IsApproved));
        }

        public async Task<IEnumerable<ReviewDto>> GetReviewsByProductIdAsync(int productId)
        {
            var reviews = await _reviewRepository.GetAllAsync();
            return _mapper.Map<IEnumerable<ReviewDto>>(reviews.Where(r => r.ProductId == productId && r.IsApproved).OrderByDescending(r => r.CreatedAt));
        }

        public async Task<ReviewDto> GetReviewByIdAsync(int id)
        {
            var review = await _reviewRepository.GetByIdAsync(id);
            return _mapper.Map<ReviewDto>(review);
        }

        public async Task<ReviewDto> CreateReviewAsync(CreateReviewDto reviewDto)
        {
            var review = _mapper.Map<Review>(reviewDto);
            review.IsApproved = false;
            review.CreatedAt = System.DateTime.UtcNow;
            var createdReview = await _reviewRepository.AddAsync(review);
            return _mapper.Map<ReviewDto>(createdReview);
        }

        public async Task<ReviewDto> UpdateReviewAsync(int id, UpdateReviewDto reviewDto)
        {
            var existingReview = await _reviewRepository.GetByIdAsync(id);
            if (existingReview == null) return null;

            if (reviewDto.IsApproved.HasValue) existingReview.IsApproved = reviewDto.IsApproved.Value;
            if (reviewDto.IsFeatured.HasValue) existingReview.IsFeatured = reviewDto.IsFeatured.Value;

            var updatedReview = await _reviewRepository.UpdateAsync(existingReview);
            return _mapper.Map<ReviewDto>(updatedReview);
        }

        public async Task<ReviewDto> ToggleFeaturedAsync(int id)
        {
            var review = await _reviewRepository.GetByIdAsync(id);
            if (review == null) return null;

            review.IsFeatured = !review.IsFeatured;
            var updatedReview = await _reviewRepository.UpdateAsync(review);
            return _mapper.Map<ReviewDto>(updatedReview);
        }

        public async Task<bool> DeleteReviewAsync(int id)
        {
            return await _reviewRepository.DeleteAsync(id);
        }
    }
}
